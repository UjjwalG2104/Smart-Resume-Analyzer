package com.resume.analyzer.dto;

import java.util.List;

public class AnalysisResponse {
    private String id;
    private int score;
    private List<String> skillsFound;
    private List<String> skillsMissing;
    private List<String> suggestions;
    private String predictedRole;
    private String date;
    
    // Default constructor
    public AnalysisResponse() {}
    
    // Parameterized constructor
    public AnalysisResponse(String id, int score, List<String> skillsFound, 
                           List<String> skillsMissing, List<String> suggestions, 
                           String predictedRole, String date) {
        this.id = id;
        this.score = score;
        this.skillsFound = skillsFound;
        this.skillsMissing = skillsMissing;
        this.suggestions = suggestions;
        this.predictedRole = predictedRole;
        this.date = date;
    }
    
    // Getters and Setters
    public String getId() {
        return id;
    }
    
    public void setId(String id) {
        this.id = id;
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
    
    public String getDate() {
        return date;
    }
    
    public void setDate(String date) {
        this.date = date;
    }
}
