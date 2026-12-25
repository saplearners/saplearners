package com.example.sapdesignfirst.service;

import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.ObjectMapper;
import com.example.sapdesignfirst.model.MindMapModels.MindMapDataset;
import jakarta.annotation.PostConstruct;
import org.springframework.core.io.ClassPathResource;
import org.springframework.stereotype.Service;

import java.io.IOException;
import java.io.InputStream;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class MindMapService {

    private final ObjectMapper objectMapper;
    private Map<String, MindMapDataset> datasets = new HashMap<>();
    private final Map<String, Set<String>> masteryStore = new ConcurrentHashMap<>();

    public MindMapService(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    @PostConstruct
    public void init() throws IOException {
        ClassPathResource resource = new ClassPathResource("data/mindmap-data.json");
        try (InputStream is = resource.getInputStream()) {
            this.datasets = objectMapper.readValue(is, new TypeReference<Map<String, MindMapDataset>>() {});
        }
    }

    public MindMapDataset getDataset(String track, String level) {
        String key;
        if ("hybris".equalsIgnoreCase(track)) {
            key = "hybris";
        } else {
            key = "fresher".equalsIgnoreCase(level) ? "sd_beginner" : "sd_experienced";
        }
        return datasets.getOrDefault(key, datasets.get("hybris"));
    }

    public Set<String> getMasteredNodes(String trackKey) {
        return masteryStore.getOrDefault(trackKey, Collections.emptySet());
    }

    public Set<String> toggleMastered(String trackKey, String nodeId, boolean mastered) {
        Set<String> set = masteryStore.computeIfAbsent(trackKey, k -> ConcurrentHashMap.newKeySet());
        if (mastered) {
            set.add(nodeId);
        } else {
            set.remove(nodeId);
        }
        return set;
    }
}