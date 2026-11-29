
package com.sh.app.repositories;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.sh.app.entity.AccessRole;

public interface AccessRoleRepository
        extends JpaRepository<AccessRole, Long> {

    Optional<AccessRole> findByNameIgnoreCase(String name);

    boolean existsByNameIgnoreCase(String name);
}
