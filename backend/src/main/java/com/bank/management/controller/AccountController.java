package com.bank.management.controller;

import com.bank.management.dto.request.CreateAccountRequest;
import com.bank.management.dto.response.AccountResponse;
import com.bank.management.dto.response.ApiResponse;
import com.bank.management.security.UserDetailsImpl;
import com.bank.management.service.AccountService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/accounts")
@RequiredArgsConstructor
public class AccountController {

    private final AccountService accountService;

    @PostMapping
    public ResponseEntity<ApiResponse<AccountResponse>> createAccount(
            @AuthenticationPrincipal UserDetailsImpl user,
            @Valid @RequestBody CreateAccountRequest request) {
        AccountResponse response = accountService.createAccount(user.getId(), request);
        return ResponseEntity.ok(ApiResponse.success("Account created successfully", response));
    }

    @GetMapping
    public ResponseEntity<ApiResponse<List<AccountResponse>>> getMyAccounts(
            @AuthenticationPrincipal UserDetailsImpl user) {
        List<AccountResponse> accounts = accountService.getAccountsForUser(user.getId());
        return ResponseEntity.ok(ApiResponse.success("Accounts retrieved", accounts));
    }

    @GetMapping("/{accountNumber}")
    public ResponseEntity<ApiResponse<AccountResponse>> getAccount(
            @AuthenticationPrincipal UserDetailsImpl user,
            @PathVariable String accountNumber) {
        boolean isAdmin = isAdmin();
        AccountResponse response = accountService.getAccountDetails(user.getId(), accountNumber, isAdmin);
        return ResponseEntity.ok(ApiResponse.success("Account retrieved", response));
    }

    private boolean isAdmin() {
        return SecurityContextHolder.getContext().getAuthentication().getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }
}
