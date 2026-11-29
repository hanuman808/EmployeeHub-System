package com.sh.app.controllers;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import com.sh.app.dto.RecruitmentDtos.CandidateRequest;
import com.sh.app.dto.RecruitmentDtos.CandidateResponse;
import com.sh.app.dto.RecruitmentDtos.JobRequest;
import com.sh.app.dto.RecruitmentDtos.JobResponse;
import com.sh.app.dto.RecruitmentDtos.StageRequest;
import com.sh.app.dto.RecruitmentDtos.StatusRequest;
import com.sh.app.services.RecruitmentService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/recruitment")
public class RecruitmentController {

    private final RecruitmentService service;

    public RecruitmentController(RecruitmentService service) {
        this.service = service;
    }

    // ----- Jobs -----

    @GetMapping("/jobs")
    public List<JobResponse> listJobs() {
        return service.listJobs();
    }

    @PostMapping("/jobs")
    @ResponseStatus(HttpStatus.CREATED)
    public JobResponse createJob(@Valid @RequestBody JobRequest request) {
        return service.createJob(request);
    }

    @PutMapping("/jobs/{id}")
    public JobResponse updateJob(
            @PathVariable Long id,
            @Valid @RequestBody JobRequest request) {
        return service.updateJob(id, request);
    }

    @PatchMapping("/jobs/{id}/status")
    public JobResponse setJobStatus(
            @PathVariable Long id,
            @Valid @RequestBody StatusRequest request) {
        return service.setJobStatus(id, request.status());
    }

    @DeleteMapping("/jobs/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteJob(@PathVariable Long id) {
        service.deleteJob(id);
    }

    // ----- Candidates -----

    @GetMapping("/candidates")
    public List<CandidateResponse> listCandidates() {
        return service.listCandidates();
    }

    @PostMapping("/candidates")
    @ResponseStatus(HttpStatus.CREATED)
    public CandidateResponse addCandidate(@Valid @RequestBody CandidateRequest request) {
        return service.addCandidate(request);
    }

    @PatchMapping("/candidates/{id}/stage")
    public CandidateResponse moveStage(
            @PathVariable Long id,
            @Valid @RequestBody StageRequest request) {
        return service.moveStage(id, request.stage());
    }

    @DeleteMapping("/candidates/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void deleteCandidate(@PathVariable Long id) {
        service.deleteCandidate(id);
    }
}