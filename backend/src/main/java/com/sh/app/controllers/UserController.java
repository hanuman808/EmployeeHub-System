
package com.sh.app.controllers;

import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.sh.app.dto.ResetPasswordRequest;
import com.sh.app.dto.UserManagementResponse;
import com.sh.app.dto.UserStatusRequest;
import com.sh.app.services.EmployeeService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final EmployeeService employeeService;

    public UserController(EmployeeService employeeService) {
        this.employeeService = employeeService;
    }

    // Get all users or search by name/email.
    @GetMapping
    public ResponseEntity<List<UserManagementResponse>> getAllUsers(
            @RequestParam(required = false) String search) {

        return ResponseEntity.ok(
                employeeService.getAllUsers(search)
        );
    }

    // Activate or deactivate an employee account.
    @PatchMapping("/{id}/status")
    public ResponseEntity<UserManagementResponse> updateUserStatus(
            @PathVariable Long id,
            @Valid @RequestBody UserStatusRequest request) {

        return ResponseEntity.ok(
                employeeService.updateUserStatus(id, request)
        );
    }

    // Reset an employee's password.
    @PatchMapping("/{id}/password")
    public ResponseEntity<Void> resetUserPassword(
            @PathVariable Long id,
            @Valid @RequestBody ResetPasswordRequest request) {

        employeeService.resetUserPassword(id, request);

        return ResponseEntity.noContent().build();
    }
}
