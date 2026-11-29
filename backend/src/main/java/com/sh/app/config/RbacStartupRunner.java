
package com.sh.app.config;

import com.sh.app.services.RbacDataInitializer;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;

@Component
@Order(1)
public class RbacStartupRunner implements ApplicationRunner {

    private final RbacDataInitializer initializer;

    public RbacStartupRunner(RbacDataInitializer initializer) {
        this.initializer = initializer;
    }

    @Override
    public void run(ApplicationArguments args) {
        initializer.initializeDefaults();
    }
}
