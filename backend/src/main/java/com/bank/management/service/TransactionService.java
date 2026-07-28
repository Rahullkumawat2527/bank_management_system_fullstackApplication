package com.bank.management.service;

import com.bank.management.dto.request.DepositRequest;
import com.bank.management.dto.request.TransferRequest;
import com.bank.management.dto.request.WithdrawRequest;
import com.bank.management.dto.response.TransactionResponse;
import com.bank.management.entity.Account;
import com.bank.management.entity.Transaction;
import com.bank.management.entity.User;
import com.bank.management.exception.AccountFrozenException;
import com.bank.management.exception.InsufficientFundsException;
import com.bank.management.exception.ResourceNotFoundException;
import com.bank.management.repository.AccountRepository;
import com.bank.management.repository.TransactionRepository;
import com.bank.management.util.IdGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TransactionService {

    private final AccountRepository accountRepository;
    private final TransactionRepository transactionRepository;
    private final AccountService accountService;
    private final EmailService emailService;

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public TransactionResponse deposit(Long userId, boolean isAdmin, DepositRequest request) {
        Account account = accountRepository.findByAccountNumberForUpdate(request.getAccountNumber())
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));

        accountService.assertOwnership(account, userId, isAdmin);
        assertActive(account);

        account.setBalance(account.getBalance().add(request.getAmount()));
        accountRepository.save(account);

        Transaction transaction = recordTransaction(
                Transaction.TransactionType.DEPOSIT, account.getAccountNumber(), null,
                request.getAmount(), account.getBalance(), request.getDescription()
        );

        notify(account, "Deposit", request.getAmount());
        return TransactionResponse.fromEntity(transaction);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public TransactionResponse withdraw(Long userId, boolean isAdmin, WithdrawRequest request) {
        Account account = accountRepository.findByAccountNumberForUpdate(request.getAccountNumber())
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));

        accountService.assertOwnership(account, userId, isAdmin);
        assertActive(account);
        assertSufficientFunds(account, request.getAmount());

        account.setBalance(account.getBalance().subtract(request.getAmount()));
        accountRepository.save(account);

        Transaction transaction = recordTransaction(
                Transaction.TransactionType.WITHDRAWAL, account.getAccountNumber(), null,
                request.getAmount(), account.getBalance(), request.getDescription()
        );

        notify(account, "Withdrawal", request.getAmount());
        return TransactionResponse.fromEntity(transaction);
    }

    /**
     * Transfers funds between two accounts atomically.
     * Locks accounts in a consistent (ascending account-number) order to avoid deadlocks
     * when two transfers happen concurrently in opposite directions.
     */
    @Transactional(isolation = Isolation.READ_COMMITTED)
    public TransactionResponse transfer(Long userId, boolean isAdmin, TransferRequest request) {
        if (request.getFromAccountNumber().equals(request.getToAccountNumber())) {
            throw new IllegalArgumentException("Cannot transfer to the same account");
        }

        String first = request.getFromAccountNumber().compareTo(request.getToAccountNumber()) < 0
                ? request.getFromAccountNumber() : request.getToAccountNumber();
        String second = first.equals(request.getFromAccountNumber())
                ? request.getToAccountNumber() : request.getFromAccountNumber();

        Account lock1 = accountRepository.findByAccountNumberForUpdate(first)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found: " + first));
        Account lock2 = accountRepository.findByAccountNumberForUpdate(second)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found: " + second));

        Account fromAccount = first.equals(request.getFromAccountNumber()) ? lock1 : lock2;
        Account toAccount = first.equals(request.getFromAccountNumber()) ? lock2 : lock1;

        accountService.assertOwnership(fromAccount, userId, isAdmin);
        assertActive(fromAccount);
        assertActive(toAccount);
        assertSufficientFunds(fromAccount, request.getAmount());

        fromAccount.setBalance(fromAccount.getBalance().subtract(request.getAmount()));
        toAccount.setBalance(toAccount.getBalance().add(request.getAmount()));

        accountRepository.save(fromAccount);
        accountRepository.save(toAccount);

        // Two ledger entries: one for each side of the transfer, sharing context via counterparty field
        recordTransaction(Transaction.TransactionType.TRANSFER_OUT, fromAccount.getAccountNumber(),
                toAccount.getAccountNumber(), request.getAmount(), fromAccount.getBalance(), request.getDescription());

        Transaction inbound = recordTransaction(Transaction.TransactionType.TRANSFER_IN, toAccount.getAccountNumber(),
                fromAccount.getAccountNumber(), request.getAmount(), toAccount.getBalance(), request.getDescription());

        notify(fromAccount, "Transfer sent", request.getAmount());
        notify(toAccount, "Transfer received", request.getAmount());

        return TransactionResponse.fromEntity(inbound);
    }

    public Page<TransactionResponse> getTransactionHistory(Long userId, boolean isAdmin,
                                                             String accountNumber, Pageable pageable) {
        Account account = accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));
        accountService.assertOwnership(account, userId, isAdmin);

        return transactionRepository.findByAccountNumberOrderByTimestampDesc(accountNumber, pageable)
                .map(TransactionResponse::fromEntity);
    }

    private Transaction recordTransaction(Transaction.TransactionType type, String accountNumber,
                                           String counterparty, BigDecimal amount, BigDecimal balanceAfter,
                                           String description) {
        Transaction transaction = Transaction.builder()
                .referenceId(IdGenerator.generateTransactionReference())
                .type(type)
                .amount(amount)
                .balanceAfter(balanceAfter)
                .accountNumber(accountNumber)
                .counterpartyAccountNumber(counterparty)
                .status(Transaction.TransactionStatus.SUCCESS)
                .description(description)
                .build();
        return transactionRepository.save(transaction);
    }

    private void assertActive(Account account) {
        if (account.getStatus() != Account.AccountStatus.ACTIVE) {
            throw new AccountFrozenException("Account " + account.getAccountNumber() + " is not active");
        }
    }

    private void assertSufficientFunds(Account account, BigDecimal amount) {
        if (account.getBalance().compareTo(amount) < 0) {
            throw new InsufficientFundsException("Insufficient funds in account " + account.getAccountNumber());
        }
    }

    private void notify(Account account, String type, BigDecimal amount) {
        User user = account.getUser();
        emailService.sendTransactionNotification(
                user.getEmail(), user.getFullName(), type, amount, account.getAccountNumber(), account.getBalance()
        );
    }
}
