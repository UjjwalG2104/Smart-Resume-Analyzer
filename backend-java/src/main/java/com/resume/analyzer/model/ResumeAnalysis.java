package com.resume.analyzer.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.Field;
import java.time.LocalDateTime;
import java.util.List;

@Document(collection = "resume_analysis")
public class ResumeAnalysis {
    @Id
    private String id;
    
    @Field("userId")
    private String userId;
    
    @Field("score")
    private int score;
    
    @Field("skillsFound")
    private List<String> skillsFound;
    
    @Field("skillsMissing")
    private List<String> skillsMissing;
    
    @Field("suggestions")
    private List<String> suggestions;
    
    @Field("predictedRole")
    private String predictedRole;
    
    @Field("resumeText")
    private String resumeText;
    
    @Field("date")
    private LocalDateTime date;
    
    // Default constructor
    public ResumeAnalysis() {
        this.date = LocalDateTime.now();
    }
    
    // Parameterized constructor
    public ResumeAnalysis(String userId, int score, List<String> skillsFound, 
                         List<String> skillsMissing, List<String> suggestions, 
                         String predictedRole, String resumeText) {
        this.userId = userId;
        this.score = score;
        this.skillsFound = skillsFound;
        this.skillsMissing = skillsMissing;
        this.suggestions = suggestions;
        this.predictedRole = predictedRole;
        this.resumeText = resumeText;
        this.date = LocalDateTime.now();
    }
    
    // Getters and Setters
    public String getId() {
        return id;
    }
    
    public void setId(String id) {
        this.id = id;
    }
    
    public String getUserId() {
        return userId;
    }
    
    public void setUserId(String userId) {
        this.userId = userId;
    }
    
    public int getScore() {
        return score;
    }
    
    public void setScore(int score) {
        this.score = score;
    }
    
    public List<String> getSkillsFound() {
        return skillsFound;
    }
    
    public void setSkillsFound(List<String> skillsFound) {
        this.skillsFound = skillsFound;
    }
    
    public List<String> getSkillsMissing() {
        return skillsMissing;
    }
    
    public void setSkillsMissing(List<String> skillsMissing) {
        this.skillsMissing = skillsMissing;
    }
    
    public List<String> getSuggestions() {
        return suggestions;
    }
    
    public void setSuggestions(List<String> suggestions) {
        this.suggestions = suggestions;
    }
    
    public String getPredictedRole() {
        return predictedRole;
    }
    
    public void setPredictedRole(String predictedRole) {
        this.predictedRole = predictedRole;
    }
    
    public String getResumeText() {
        return resumeText;
    }
    
    public void setResumeText(String resumeText) {
        this.resumeText = resumeText;
    }
    
    public LocalDateTime getDate() {
        return date;
    }
    
    public void setDate(LocalDateTime date) {
        this.date = date;
    }
}
