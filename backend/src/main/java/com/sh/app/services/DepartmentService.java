package com.sh.app.service;

import com.sh.app.dto.DepartmentRequest;
import com.sh.app.dto.DepartmentResponse;
import com.sh.app.entity.Department;
import com.sh.app.repositories.DepartmentRepo;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;

@Service
public class DepartmentService {

    private final DepartmentRepo departmentRepo;

    public DepartmentService(DepartmentRepo departmentRepo) {
        this.departmentRepo = departmentRepo;
    }

    // CREATE
    public DepartmentResponse createDepartment(DepartmentRequest request) {

        String name = request.name().trim();

        if (departmentRepo.existsByNameIgnoreCase(name)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Department already exists"
            );
        }

        Department department = new Department(
                name,
                request.description()
        );

        Department saved = departmentRepo.save(department);

        return mapToResponse(saved);
    }

    // GET ALL
    @Transactional(readOnly = true)
    public List<DepartmentResponse> getAllDepartments() {

        return departmentRepo.findAll()
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // GET BY ID
    @Transactional(readOnly = true)
    public DepartmentResponse getDepartmentById(Long id) {

        Department department = departmentRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Department not found"
                ));

        return mapToResponse(department);
    }

    // UPDATE
    public DepartmentResponse updateDepartment(
            Long id,
            DepartmentRequest request) {

        Department department = departmentRepo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Department not found"
                ));

        String name = request.name().trim();

        if (departmentRepo.existsByNameIgnoreCaseAndIdNot(name, id)) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "Department name already exists"
            );
        }

        department.setName(name);
        department.setDescription(request.description());

        Department updated = departmentRepo.save(department);

        return mapToResponse(updated);
    }

    // DELETE
    public void deleteDepartment(Long id) {

        if (!departmentRepo.existsById(id)) {
            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Department not found"
            );
        }

        departmentRepo.deleteById(id);
    }

    // ENTITY TO DTO MAPPING
    private DepartmentResponse mapToResponse(Department department) {

        return new DepartmentResponse(
                department.getId(),
                department.getName(),
                department.getDescription()
        );
    }
}