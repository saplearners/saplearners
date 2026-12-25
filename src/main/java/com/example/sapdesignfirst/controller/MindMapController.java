package com.example.sapdesignfirst.controller;

import com.example.sapdesignfirst.model.MindMapModels.MindMapDataset;
import com.example.sapdesignfirst.service.MindMapService;
import org.springframework.web.bind.annotation.*;

import java.util.Set;

@RestController
@RequestMapping("/api")
public class MindMapController {

    private final MindMapService mindMapService;

    public MindMapController(MindMapService mindMapService) {
        this.mindMapService = mindMapService;
    }

    @GetMapping("/mindmap")
    public MindMapDataset getMindMap(
            @RequestParam(defaultValue = "hybris") String track,
            @RequestParam(defaultValue = "fresher") String level) {
        return mindMapService.getDataset(track, level);
    }

    @GetMapping("/mastery/{trackKey}")
    public Set<String> getMastery(@PathVariable String trackKey) {
        return mindMapService.getMasteredNodes(trackKey);
    }

    @PostMapping("/mastery/{trackKey}")
    public Set<String> updateMastery(
            @PathVariable String trackKey,
            @RequestParam String nodeId,
            @RequestParam boolean mastered) {
        return mindMapService.toggleMastered(trackKey, nodeId, mastered);
    }
}