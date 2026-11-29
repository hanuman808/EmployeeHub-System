package com.sh.app.services;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import com.sh.app.dto.RecruitmentDtos.CandidateRequest;
import com.sh.app.dto.RecruitmentDtos.CandidateResponse;
import com.sh.app.dto.RecruitmentDtos.JobRequest;
import com.sh.app.dto.RecruitmentDtos.JobResponse;
import com.sh.app.entity.Candidate;
import com.sh.app.entity.JobOpening;
import com.sh.app.repositories.CandidateRepository;
import com.sh.app.repositories.JobOpeningRepository;

@Service
@Transactional(readOnly = true)
public class RecruitmentService {

    private final JobOpeningRepository jobRepository;
    private final CandidateRepository candidateRepository;

    public RecruitmentService(
            JobOpeningRepository jobRepository,
            CandidateRepository candidateRepository) {

        this.jobRepository = jobRepository;
        this.candidateRepository = candidateRepository;
    }

    // ---------------------------------------------------------------
    // Jobs
    // ---------------------------------------------------------------

    public List<JobResponse> listJobs() {
        return jobRepository.findAll(Sort.by(Sort.Direction.DESC, "createdAt"))
                .stream()
                .map(this::toJobResponse)
                .toList();
    }

    @Transactional
    public JobResponse createJob(JobRequest request) {
        JobOpening job = new JobOpening();
        apply(job, request);
        return toJobResponse(jobRepository.save(job));
    }

    @Transactional
    public JobResponse updateJob(Long id, JobRequest request) {
        JobOpening job = findJob(id);
        apply(job, request);
        return toJobResponse(jobRepository.save(job));
    }

    @Transactional
    public JobResponse setJobStatus(Long id, JobOpening.Status status) {
        JobOpening job = findJob(id);
        job.setStatus(status);
        return toJobResponse(jobRepository.save(job));
    }

    @Transactional
    public void deleteJob(Long id) {
        JobOpening job = findJob(id);

        if (candidateRepository.countByJobId(id) > 0) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This job has candidates. Close it instead of deleting it."
            );
        }

        jobRepository.delete(job);
    }

    // ---------------------------------------------------------------
    // Candidates
    // ---------------------------------------------------------------

    public List<CandidateResponse> listCandidates() {
        Map<Long, String> titles = jobRepository.findAll().stream()
                .collect(Collectors.toMap(JobOpening::getId, JobOpening::getTitle));

        return candidateRepository.findAllByOrderByAppliedAtDesc().stream()
                .map(c -> CandidateResponse.from(c, titles.get(c.getJobId())))
                .toList();
    }

    @Transactional
    public CandidateResponse addCandidate(CandidateRequest request) {
        JobOpening job = findJob(request.jobId());

        if (job.getStatus() != JobOpening.Status.OPEN) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This job is closed and cannot accept candidates."
            );
        }

        String email = request.email().trim();

        if (candidateRepository.existsByJobIdAndEmailIgnoreCase(job.getId(), email)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This candidate has already applied for this job."
            );
        }

        Candidate candidate = new Candidate();
        candidate.setJobId(job.getId());
        candidate.setName(request.name().trim());
        candidate.setEmail(email);
        candidate.setPhone(blankToNull(request.phone()));
        candidate.setNotes(blankToNull(request.notes()));

        return CandidateResponse.from(candidateRepository.save(candidate), job.getTitle());
    }

    @Transactional
    public CandidateResponse moveStage(Long id, Candidate.Stage stage) {
        Candidate candidate = findCandidate(id);
        candidate.setStage(stage);

        String title = jobRepository.findById(candidate.getJobId())
                .map(JobOpening::getTitle)
                .orElse(null);

        return CandidateResponse.from(candidateRepository.save(candidate), title);
    }

    @Transactional
    public void deleteCandidate(Long id) {
        candidateRepository.delete(findCandidate(id));
    }

    // ---------------------------------------------------------------
    // Helpers
    // ---------------------------------------------------------------

    private void apply(JobOpening job, JobRequest request) {
        job.setTitle(request.title().trim());
        job.setDepartmentId(request.departmentId());
        job.setLocation(blankToNull(request.location()));
        job.setEmploymentType(blankToNull(request.employmentType()));
        job.setOpenings(request.openings());
        job.setDescription(blankToNull(request.description()));
    }

    private JobResponse toJobResponse(JobOpening job) {
        return JobResponse.from(job, candidateRepository.countByJobId(job.getId()));
    }

    private JobOpening findJob(Long id) {
        return jobRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Job not found"));
    }

    private Candidate findCandidate(Long id) {
        return candidateRepository.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Candidate not found"));
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}