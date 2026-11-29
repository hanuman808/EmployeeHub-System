package com.sh.app.dto;

import java.time.LocalDateTime;

import com.sh.app.entity.Candidate;
import com.sh.app.entity.JobOpening;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public final class RecruitmentDtos {

    private RecruitmentDtos() {
    }

    public record JobRequest(
            @NotBlank(message = "Job title is required")
            @Size(max = 150, message = "Title cannot exceed 150 characters")
            String title,

            Long departmentId,

            @Size(max = 100, message = "Location cannot exceed 100 characters")
            String location,

            @Size(max = 30, message = "Employment type is too long")
            String employmentType,

            @Min(value = 1, message = "At least one opening is required")
            int openings,

            @Size(max = 2000, message = "Description cannot exceed 2000 characters")
            String description
    ) {}

    public record JobResponse(
            Long id,
            String title,
            Long departmentId,
            String location,
            String employmentType,
            int openings,
            String description,
            String status,
            LocalDateTime createdAt,
            long candidateCount
    ) {
        public static JobResponse from(JobOpening job, long candidateCount) {
            return new JobResponse(
                    job.getId(), job.getTitle(), job.getDepartmentId(),
                    job.getLocation(), job.getEmploymentType(), job.getOpenings(),
                    job.getDescription(), job.getStatus().name(),
                    job.getCreatedAt(), candidateCount);
        }
    }

    public record StatusRequest(
            @NotNull(message = "Status is required") JobOpening.Status status
    ) {}

    public record CandidateRequest(
            @NotNull(message = "Job is required") Long jobId,

            @NotBlank(message = "Name is required")
            @Size(max = 120, message = "Name cannot exceed 120 characters")
            String name,

            @NotBlank(message = "Email is required")
            @Email(message = "Enter a valid email")
            @Size(max = 150, message = "Email cannot exceed 150 characters")
            String email,

            @Size(max = 30, message = "Phone is too long")
            String phone,

            @Size(max = 1000, message = "Notes cannot exceed 1000 characters")
            String notes
    ) {}

    public record CandidateResponse(
            Long id,
            Long jobId,
            String jobTitle,
            String name,
            String email,
            String phone,
            String notes,
            String stage,
            LocalDateTime appliedAt
    ) {
        public static CandidateResponse from(Candidate c, String jobTitle) {
            return new CandidateResponse(
                    c.getId(), c.getJobId(), jobTitle, c.getName(), c.getEmail(),
                    c.getPhone(), c.getNotes(), c.getStage().name(), c.getAppliedAt());
        }
    }

    public record StageRequest(
            @NotNull(message = "Stage is required") Candidate.Stage stage
    ) {}
}