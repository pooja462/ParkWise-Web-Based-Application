package com.example.traffic_management_system.entity;

import jakarta.persistence.*;

@Entity
public class ParkingSlot {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long parkingSlotId;

    private int slotNumber;

    @Enumerated(EnumType.STRING)
    private SlotStatus slotStatus;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name="parking_lot_id")
    private ParkingLot parkingLot;

    private int floor;

    public ParkingSlot(){}
    public Long getParkingSlotId()

    {return parkingSlotId;}
    public void setParkingSlotId(Long parkingSlotId)
    {
        this.parkingSlotId=parkingSlotId;
    }

    public SlotStatus getSlotStatus(){
        return slotStatus;
    }

    public void setSlotStatus(SlotStatus slotStatus) {
        this.slotStatus = slotStatus;
    }

    public void setSlotNumber(int slotNumber) {
        this.slotNumber = slotNumber;
    }

    public int getSlotNumber() {
        return slotNumber;
    }

    public int getFloor() {
        return floor;
    }

    public void setFloor(int floor) {
        this.floor = floor;
    }

    public ParkingLot getParkingLot() {
        return parkingLot;
    }

    public void setParkingLot(ParkingLot parkinglot) {
        this.parkingLot = parkinglot;
    }
}
