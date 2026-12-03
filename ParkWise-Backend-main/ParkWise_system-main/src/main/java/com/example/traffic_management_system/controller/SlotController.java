package com.example.traffic_management_system.controller;

import com.example.traffic_management_system.entity.ParkingSlot;
import com.example.traffic_management_system.service.ParkingSlotService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/parkingslots")
public class SlotController {
    private final ParkingSlotService slotService;
    public SlotController(ParkingSlotService slotService)
    {
        this.slotService=slotService;
    }
    @PostMapping
    public ParkingSlot saveSlot(@RequestBody ParkingSlot slot)
    {
        return slotService.saveParkingSlot(slot);
    }
    @DeleteMapping("/{id}")
    public ParkingSlot deleteSlot(@PathVariable Long id)
    {
        return slotService.deleteSlot(id);
    }
    @PutMapping("/{id}")
    public ParkingSlot updateSlot(@PathVariable Long id,
                                  @RequestBody ParkingSlot slot)
    {
        return slotService.updateParkingSlot(id,slot);
    }
    @GetMapping
    public List<ParkingSlot> getAllSlots()
    {
        return slotService.getAllSlots();
    }
    @GetMapping("/{id}")
    public ParkingSlot getSlotById(@PathVariable Long id)
    {
        return slotService.getParkingSlot(id);
    }
}
