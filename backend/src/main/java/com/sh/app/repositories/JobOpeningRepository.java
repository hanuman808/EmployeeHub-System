package com.sh.app.repositories;

import org.springframework.data.jpa.repository.JpaRepository;

import com.sh.app.entity.JobOpening;

public interface JobOpeningRepository extends JpaRepository<JobOpening, Long> {
}