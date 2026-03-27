package com.resume.analyzer.repository;

import com.resume.analyzer.model.ResumeAnalysis;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ResumeAnalysisRepository extends MongoRepository<ResumeAnalysis, String> {
    List<ResumeAnalysis> findByUserId(String userId);
    List<ResumeAnalysis> findByUserIdOrderByDateDesc(String userId);
}
