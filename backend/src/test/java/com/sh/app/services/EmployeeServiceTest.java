package com.sh.app.services;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.math.BigDecimal;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.ArgumentCaptor;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.Spy;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.sh.app.dto.EmployeeRequest;
import com.sh.app.dto.EmployeeResponse;
import com.sh.app.entity.Employee;
import com.sh.app.entity.Gender;
import com.sh.app.exception.ResourceNotFoundException;
import com.sh.app.mapper.EmployeeMapper;
import com.sh.app.repositories.EmployeeRepo;

@ExtendWith(MockitoExtension.class)
class EmployeeServiceTest {

    @Mock EmployeeRepo repo;
    @Mock PasswordEncoder encoder;
    @Spy EmployeeMapper mapper = new EmployeeMapper();
    @InjectMocks EmployeeService service;

    @Test
    void create_hashesPassword() {
        EmployeeRequest req = new EmployeeRequest("Neha", "secret123", new BigDecimal("70900"), 25, Gender.FEMALE);
        when(encoder.encode("secret123")).thenReturn("HASHED");
        when(repo.save(any(Employee.class))).thenAnswer(i -> i.getArgument(0));

        EmployeeResponse res = service.create(req);

        ArgumentCaptor<Employee> captor = ArgumentCaptor.forClass(Employee.class);
        verify(repo).save(captor.capture());
        assertEquals("HASHED", captor.getValue().getPassword());
        assertEquals("Neha", res.name());
    }

    @Test
    void create_shortPassword_throws() {
        EmployeeRequest req = new EmployeeRequest("Neha", "123", new BigDecimal("70900"), 25, Gender.FEMALE);
        assertThrows(IllegalArgumentException.class, () -> service.create(req));
        verify(repo, never()).save(any());
    }

    @Test
    void getById_missing_throwsNotFound() {
        when(repo.findById(99L)).thenReturn(Optional.empty());
        assertThrows(ResourceNotFoundException.class, () -> service.getById(99L));
    }
}