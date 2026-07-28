package com.bank.management.service;

import com.bank.management.dto.request.CreateAccountRequest;
import com.bank.management.dto.response.AccountResponse;
import com.bank.management.entity.Account;
import com.bank.management.entity.User;
import com.bank.management.exception.ResourceNotFoundException;
import com.bank.management.repository.AccountRepository;
import com.bank.management.repository.UserRepository;
import com.bank.management.util.IdGenerator;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AccountService {

    private final AccountRepository accountRepository;
    private final UserRepository userRepository;

    @Transactional
    public AccountResponse createAccount(Long userId, CreateAccountRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String accountNumber;
        do {
            accountNumber = IdGenerator.generateAccountNumber();
        } while (accountRepository.existsByAccountNumber(accountNumber)); // guarantee uniqueness

        Account account = Account.builder()
                .accountNumber(accountNumber)
                .accountType(request.getAccountType())
                .user(user)
                .build();

        return AccountResponse.fromEntity(accountRepository.save(account));
    }

    public List<AccountResponse> getAccountsForUser(Long userId) {
        return accountRepository.findByUserId(userId).stream()
                .map(AccountResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public AccountResponse getAccountDetails(Long userId, String accountNumber, boolean isAdmin) {
        Account account = accountRepository.findByAccountNumber(accountNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Account not found"));

        assertOwnership(account, userId, isAdmin);
        return AccountResponse.fromEntity(account);
    }

    /** Ensures a customer can only access their own accounts; admins may access any. */
    public void assertOwnership(Account account, Long userId, boolean isAdmin) {
        if (!isAdmin && !account.getUser().getId().equals(userId)) {
            throw new AccessDeniedException("You do not have permission to access this account");
        }
    }
}
