
package com.example.traffic_management_system.respository;

import com.example.traffic_management_system.entity.Booking;
import com.example.traffic_management_system.entity.BookingStatus;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

public interface BookingRepository
        extends JpaRepository<Booking, Long> {

    @Query("""
        SELECT COUNT(b) > 0
        FROM Booking b
        WHERE b.parkingSlot.parkingSlotId = :slotId
        AND b.status IN (
            com.example.traffic_management_system.entity.BookingStatus.BOOKED,
            com.example.traffic_management_system.entity.BookingStatus.CHECKED_IN
        )
        AND b.startTime < :endTime
        AND b.endTime > :startTime
    """)
    boolean existsOverlappingBooking(
            @Param("slotId") Long slotId,
            @Param("startTime") LocalDateTime startTime,
            @Param("endTime") LocalDateTime endTime
    );

    List<Booking> findByUserUserId(Long userId);

    Optional<Booking> findByQrToken(String qrToken);

    // Find bookings whose 15-minute check-in deadline has passed.
    List<Booking> findByStatusAndStartTimeLessThan(
            BookingStatus status,
            LocalDateTime time
    );

    // Check whether another booking is currently checked in on this slot.
    boolean existsByParkingSlotParkingSlotIdAndStatus(
            Long slotId,
            BookingStatus status
    );
}
