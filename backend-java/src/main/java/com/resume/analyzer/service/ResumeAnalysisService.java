package com.resume.analyzer.service;

import com.resume.analyzer.model.ResumeAnalysis;
import com.resume.analyzer.repository.ResumeAnalysisRepository;
import com.resume.analyzer.repository.UserRepository;
import org.apache.tika.Tika;
import org.apache.tika.exception.TikaException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;
import java.util.Map;
import java.util.HashMap;

@Service
public class ResumeAnalysisService {
    
    @Autowired
    private ResumeAnalysisRepository resumeAnalysisRepository;
    
    @Autowired
    private UserRepository userRepository;
    
    @Value("${ai.service.url}")
    private String aiServiceUrl;
    
    @Autowired
    private RestTemplate restTemplate;
    
    private final Tika tika = new Tika();
    
    public ResumeAnalysis analyzeResume(String userId, MultipartFile file) throws IOException, TikaException {
        // Extract text from resume
        String resumeText = extractTextFromFile(file);
        
        // Call AI service for analysis
        Map<String, Object> analysisResult = callAIAnalysis(resumeText);
        
        // Call AI service for role prediction
        String predictedRole = callRolePrediction(resumeText);
        
        // Create and save analysis
        ResumeAnalysis analysis = new ResumeAnalysis();
        analysis.setUserId(userId);
        analysis.setScore((Integer) analysisResult.get("score"));
        analysis.setSkillsFound((List<String>) analysisResult.get("skillsFound"));
        analysis.setSkillsMissing((List<String>) analysisResult.get("skillsMissing"));
        analysis.setSuggestions((List<String>) analysisResult.get("suggestions"));
        analysis.setPredictedRole(predictedRole);
        analysis.setResumeText(resumeText);
        
        return resumeAnalysisRepository.save(analysis);
    }
    
    private String extractTextFromFile(MultipartFile file) throws IOException, TikaException {
        return tika.parseToString(file.getInputStream());
    }
    
    private Map<String, Object> callAIAnalysis(String resumeText) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            
            Map<String, String> request = new HashMap<>();
            request.put("text", resumeText);
            
            HttpEntity<Map<String, String>> entity = new HttpEntity<>(request, headers);
            
            ResponseEntity<Map> response = restTemplate.postForEntity(
                aiServiceUrl + "/analyze", 
                entity, 
                Map.class
            );
            
            @SuppressWarnings("unchecked")
            Map<String, Object> result = (Map<String, Object>) response.getBody();
            return result;
        } catch (Exception e) {
            // Return default analysis if AI service is unavailable
            Map<String, Object> defaultAnalysis = new HashMap<>();
            defaultAnalysis.put("score", 50);
            defaultAnalysis.put("skillsFound", List.of("Communication", "Teamwork"));
            defaultAnalysis.put("skillsMissing", List.of("Technical skills", "Experience"));
            defaultAnalysis.put("suggestions", List.of("Add more technical skills", "Include work experience"));
            return defaultAnalysis;
        }
    }
    
    private String callRolePrediction(String resumeText) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            
            Map<String, String> request = new HashMap<>();
            request.put("text", resumeText);
            
            HttpEntity<Map<String, String>> entity = new HttpEntity<>(request, headers);
            
            ResponseEntity<Map> response = restTemplate.postForEntity(
                aiServiceUrl + "/predict-role", 
                entity, 
                Map.class
            );
            
            @SuppressWarnings("unchecked")
            Map<String, Object> responseBody = (Map<String, Object>) response.getBody();
            return responseBody != null ? (String) responseBody.get("predictedRole") : "General Professional";
        } catch (Exception e) {
            return "General Professional";
        }
    }
    
    public List<ResumeAnalysis> getUserAnalysisHistory(String userId) {
        return resumeAnalysisRepository.findByUserIdOrderByDateDesc(userId);
    }
    
    public ResumeAnalysis getAnalysisById(String analysisId) {
        return resumeAnalysisRepository.findById(analysisId)
            .orElseThrow(() -> new RuntimeException("Analysis not found"));
    }
}
