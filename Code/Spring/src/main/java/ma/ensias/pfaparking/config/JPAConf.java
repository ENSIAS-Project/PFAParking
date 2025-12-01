package ma.ensias.pfaparking.config;

import org.springframework.context.annotation.Configuration;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.transaction.annotation.EnableTransactionManagement;

@Configuration
@EnableJpaRepositories(basePackages = "ma.ensias.pfaparking.repository")
@EnableTransactionManagement
public class JPAConf {

}
