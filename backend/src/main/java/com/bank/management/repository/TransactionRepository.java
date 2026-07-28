package com.bank.management.repository;

import com.bank.management.entity.Transaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface TransactionRepository extends JpaRepository<Transaction, Long> {
    Page<Transaction> findByAccountNumberOrderByTimestampDesc(String accountNumber, Pageable pageable);
}
