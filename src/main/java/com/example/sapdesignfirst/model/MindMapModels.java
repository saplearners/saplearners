package com.example.sapdesignfirst.model;

import com.fasterxml.jackson.annotation.JsonInclude;
import java.util.List;

@JsonInclude(JsonInclude.Include.NON_NULL)
public class MindMapModels {

    public record Quiz(String q, List<String> options, int answer, String explanation) {}

    public record LevelContent(String analogy, String summary, Quiz quiz) {}

    public record CodeSnippet(String label, String content) {}

    public record MindNodeData(
            String id,
            String title,
            String subtitle,
            String category,
            String accent,
            String docUrl,
            String def,
            LevelContent fresher,
            LevelContent intermediate,
            LevelContent senior,
            CodeSnippet code,
            String versionNote
    ) {}

    public record BranchData(
            String id,
            String title,
            String subtitle,
            String accent,
            String docUrl,
            List<MindNodeData> children
    ) {}

    public record MindMapDataset(
            MindNodeData root,
            List<BranchData> branches
    ) {}
}