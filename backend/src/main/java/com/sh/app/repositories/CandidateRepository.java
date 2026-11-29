package com.sh.app.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.sh.app.entity.Candidate;

public interface CandidateRepository extends JpaRepository<Candidate, Long> {

    List<Candidate> findAllByOrderByAppliedAtDesc();

    long countByJobId(Long jobId);

    boolean existsByJobIdAndEmailIgnoreCase(Long jobId, String email);
}