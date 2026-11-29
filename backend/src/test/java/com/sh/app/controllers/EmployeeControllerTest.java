package com.sh.app.controllers;

import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import java.math.BigDecimal;
import java.util.List;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import com.sh.app.dto.EmployeeResponse;
import com.sh.app.entity.Gender;
import com.sh.app.exception.ResourceNotFoundException;
import com.sh.app.services.EmployeeService;

@WebMvcTest(EmployeeController.class)
class EmployeeControllerTest {

    @Autowired MockMvc mvc;
    @MockitoBean EmployeeService service;

    @Test
    void getAll_returns200_withoutPassword() throws Exception {
        when(service.getAll()).thenReturn(
                List.of(new EmployeeResponse(1L, "Rahul", new BigDecimal("5000"), 28, Gender.MALE)));

        mvc.perform(get("/api/employees"))
           .andExpect(status().isOk())
           .andExpect(jsonPath("$[0].name").value("Rahul"))
           .andExpect(jsonPath("$[0].password").doesNotExist());
    }

    @Test
    void getById_missing_returns404() throws Exception {
        when(service.getById(99L)).thenThrow(new ResourceNotFoundException("not found"));
        mvc.perform(get("/api/employees/99")).andExpect(status().isNotFound());
    }

    @Test
    void create_invalidBody_returns400() throws Exception {
        String body = """
            {"name":"","password":"secret123","salary":-5,"age":10,"gender":"Male"}
            """;
        mvc.perform(post("/api/employees").contentType(MediaType.APPLICATION_JSON).content(body))
           .andExpect(status().isBadRequest());
    }
}