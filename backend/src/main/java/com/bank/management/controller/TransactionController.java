package com.bank.management.controller;

import com.bank.management.dto.request.DepositRequest;
import com.bank.management.dto.request.TransferRequest;
import com.bank.management.dto.request.WithdrawRequest;
import com.bank.management.dto.response.ApiResponse;
import com.bank.management.dto.response.TransactionResponse;
import com.bank.management.security.UserDetailsImpl;
import com.bank.management.service.TransactionService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/transactions")
@RequiredArgsConstructor
public class TransactionController {

    private final TransactionService transactionService;

    @PostMapping("/deposit")
    public ResponseEntity<ApiResponse<TransactionResponse>> deposit(
            @AuthenticationPrincipal UserDetailsImpl user,
            @Valid @RequestBody DepositRequest request) {
        TransactionResponse response = transactionService.deposit(user.getId(), isAdmin(), request);
        return ResponseEntity.ok(ApiResponse.success("Deposit successful", response));
    }

    @PostMapping("/withdraw")
    public ResponseEntity<ApiResponse<TransactionResponse>> withdraw(
            @AuthenticationPrincipal UserDetailsImpl user,
            @Valid @RequestBody WithdrawRequest request) {
        TransactionResponse response = transactionService.withdraw(user.getId(), isAdmin(), request);
        return ResponseEntity.ok(ApiResponse.success("Withdrawal successful", response));
    }

    @PostMapping("/transfer")
    public ResponseEntity<ApiResponse<TransactionResponse>> transfer(
            @AuthenticationPrincipal UserDetailsImpl user,
            @Valid @RequestBody TransferRequest request) {
        TransactionResponse response = transactionService.transfer(user.getId(), isAdmin(), request);
        return ResponseEntity.ok(ApiResponse.success("Transfer successful", response));
    }

    @GetMapping("/history/{accountNumber}")
    public ResponseEntity<ApiResponse<Page<TransactionResponse>>> getHistory(
            @AuthenticationPrincipal UserDetailsImpl user,
            @PathVariable String accountNumber,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable = PageRequest.of(page, size);
        Page<TransactionResponse> response =
                transactionService.getTransactionHistory(user.getId(), isAdmin(), accountNumber, pageable);
        return ResponseEntity.ok(ApiResponse.success("Transaction history retrieved", response));
    }

    private boolean isAdmin() {
        return SecurityContextHolder.getContext().getAuthentication().getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }
}
