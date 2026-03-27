package com.resume.analyzer.controller;

import com.resume.analyzer.dto.AnalysisResponse;
import com.resume.analyzer.model.ResumeAnalysis;
import com.resume.analyzer.service.ResumeAnalysisService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/resume")
@CrossOrigin(origins = {"http://localhost:3000", "http://localhost:5500"})
public class ResumeController {
    
    @Autowired
    private ResumeAnalysisService resumeAnalysisService;
    
    @PostMapping("/upload")
    public ResponseEntity<?> uploadResume(@RequestParam("file") MultipartFile file,
                                        @RequestParam("userId") String userId) {
        try {
            ResumeAnalysis analysis = resumeAnalysisService.analyzeResume(userId, file);
            return ResponseEntity.ok(convertToResponse(analysis));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("error", "Failed to analyze resume: " + e.getMessage()));
        }
    }
    
    @GetMapping("/analysis/{userId}")
    public ResponseEntity<List<AnalysisResponse>> getAnalysisHistory(@PathVariable String userId) {
        List<ResumeAnalysis> analyses = resumeAnalysisService.getUserAnalysisHistory(userId);
        List<AnalysisResponse> responses = analyses.stream()
            .map(this::convertToResponse)
            .collect(Collectors.toList());
        return ResponseEntity.ok(responses);
    }
    
    @GetMapping("/analysis/detail/{analysisId}")
    public ResponseEntity<AnalysisResponse> getAnalysisDetail(@PathVariable String analysisId) {
        ResumeAnalysis analysis = resumeAnalysisService.getAnalysisById(analysisId);
        return ResponseEntity.ok(convertToResponse(analysis));
    }
    
    private AnalysisResponse convertToResponse(ResumeAnalysis analysis) {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyy-MM-dd HH:mm:ss");
        return new AnalysisResponse(
            analysis.getId(),
            analysis.getScore(),
            analysis.getSkillsFound(),
            analysis.getSkillsMissing(),
            analysis.getSuggestions(),
            analysis.getPredictedRole(),
            analysis.getDate().format(formatter)
        );
    }
}
