
package com.example.traffic_management_system.service;

import com.example.traffic_management_system.entity.Booking;
import com.example.traffic_management_system.entity.BookingStatus;
import com.example.traffic_management_system.entity.ParkingLot;
import com.example.traffic_management_system.entity.ParkingSlot;
import com.example.traffic_management_system.entity.SlotStatus;
import com.example.traffic_management_system.entity.User;

import com.example.traffic_management_system.respository.BookingRepository;
import com.example.traffic_management_system.respository.ParkingSlotRepo;
import com.example.traffic_management_system.respository.UserRepository;

import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;
import java.util.UUID;

@Service
public class BookingService {

    private static final ZoneId INDIA_ZONE =
            ZoneId.of("Asia/Kolkata");

    private static final int CHECK_IN_GRACE_MINUTES = 15;

    private final ParkingSlotRepo parkingSlotRepo;
    private final UserRepository userRepository;
    private final BookingRepository bookingRepository;

    public BookingService(
            BookingRepository bookingRepository,
            UserRepository userRepository,
            ParkingSlotRepo parkingSlotRepo
    ) {
        this.parkingSlotRepo = parkingSlotRepo;
        this.bookingRepository = bookingRepository;
        this.userRepository = userRepository;
    }

    public List<Booking> getAllBookings() {
        return bookingRepository.findAll();
    }

    public Booking getBookingById(Long bookingId) {
        return bookingRepository.findById(bookingId)
                .orElseThrow(() ->
                        new RuntimeException("Booking not found"));
    }

    // Calculate price according to total booking minutes.
    private BigDecimal calculatePrice(
            ParkingLot lot,
            LocalDateTime start,
            LocalDateTime end
    ) {
        if (lot.getPricePerHour() == null ||
                lot.getPricePerHour() < 0) {
            throw new RuntimeException("Invalid parking lot price");
        }

        long totalMinutes = Duration.between(start, end).toMinutes();

        if (totalMinutes <= 0) {
            throw new RuntimeException("Invalid booking duration");
        }

        BigDecimal hourlyPrice =
                BigDecimal.valueOf(lot.getPricePerHour());

        BigDecimal pricePerMinute = hourlyPrice.divide(
                BigDecimal.valueOf(60),
                10,
                RoundingMode.HALF_UP
        );

        return pricePerMinute
                .multiply(BigDecimal.valueOf(totalMinutes))
                .setScale(2, RoundingMode.HALF_UP);
    }

    // Validate booking against parking lot operating hours.
    private void validateLotTiming(
            ParkingLot lot,
            LocalDateTime start,
            LocalDateTime end
    ) {
        if (lot.getOpenTime() == null || lot.getCloseTime() == null) {
            throw new RuntimeException(
                    "Parking lot opening and closing time not configured");
        }

        if (!start.toLocalDate().equals(end.toLocalDate())) {
            throw new RuntimeException(
                    "Booking must be within the same day");
        }

        LocalTime openTime = lot.getOpenTime();
        LocalTime closeTime = lot.getCloseTime();

        if (!closeTime.isAfter(openTime)) {
            throw new RuntimeException(
                    "Invalid parking lot operating hours");
        }

        if (start.toLocalTime().isBefore(openTime)) {
            throw new RuntimeException(
                    "Booking cannot start before parking lot opening time: "
                            + openTime);
        }

        if (end.toLocalTime().isAfter(closeTime)) {
            throw new RuntimeException(
                    "Booking cannot end after parking lot closing time: "
                            + closeTime);
        }
    }

    @Transactional
    public Booking createBooking(
            Booking booking,
            Long loggedInUserId
    ) {
        if (booking == null) {
            throw new RuntimeException("Booking data required");
        }

        if (loggedInUserId == null) {
            throw new RuntimeException("User authentication required");
        }

        if (booking.getParkingSlot() == null ||
                booking.getParkingSlot().getParkingSlotId() == null) {
            throw new RuntimeException("Parking slot required");
        }

        Long slotId = booking.getParkingSlot().getParkingSlotId();

        User user = userRepository.findById(loggedInUserId)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));

        ParkingSlot slot = parkingSlotRepo.findById(slotId)
                .orElseThrow(() ->
                        new RuntimeException("Parking slot not found"));

        LocalDateTime start = booking.getStartTime();
        LocalDateTime end = booking.getEndTime();

        if (start == null || end == null) {
            throw new RuntimeException(
                    "Start time and end time required");
        }

        if (!start.isBefore(end)) {
            throw new RuntimeException(
                    "Start time must be before end time");
        }

        LocalDateTime now = LocalDateTime.now(INDIA_ZONE);

        if (start.isBefore(now)) {
            throw new RuntimeException(
                    "Booking start time cannot be in the past");
        }

        if (booking.getVehicleNumber() == null ||
                booking.getVehicleNumber().isBlank()) {
            throw new RuntimeException("Vehicle number required");
        }

        ParkingLot lot = slot.getParkingLot();

        if (lot == null) {
            throw new RuntimeException(
                    "Parking lot not found for this slot");
        }

        if (!lot.isActive()) {
            throw new RuntimeException(
                    "This parking lot is currently inactive");
        }

        validateLotTiming(lot, start, end);

        if (slot.getSlotStatus() == SlotStatus.OCCUPIED) {
            throw new RuntimeException("Slot is currently occupied");
        }

        boolean overlap =
                bookingRepository.existsOverlappingBooking(
                        slotId, start, end);

        if (overlap) {
            throw new RuntimeException(
                    "Slot already booked for this time");
        }

        BigDecimal totalPrice = calculatePrice(lot, start, end);

        booking.setUser(user);
        booking.setParkingSlot(slot);
        booking.setStatus(BookingStatus.BOOKED);
        booking.setTotalPrice(totalPrice);

        booking.setQrToken(UUID.randomUUID().toString());
        booking.setQrGeneratedAt(now);

        return bookingRepository.save(booking);
    }

    @Transactional
    public Booking checkInByQrToken(String qrToken) {
        if (qrToken == null || qrToken.isBlank()) {
            throw new RuntimeException("QR token is required");
        }

        Booking booking = bookingRepository
                .findByQrToken(qrToken.trim())
                .orElseThrow(() ->
                        new RuntimeException("Invalid QR code"));

        return checkIn(booking.getBookingId());
    }

    @Transactional
    public Booking checkIn(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() ->
                        new RuntimeException("Booking not found"));

        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new RuntimeException(
                    "Cancelled booking cannot be checked in");
        }

        if (booking.getStatus() == BookingStatus.COMPLETED) {
            throw new RuntimeException("Booking already completed");
        }

        if (booking.getStatus() == BookingStatus.CHECKED_IN) {
            throw new RuntimeException("Booking already checked in");
        }

        if (booking.getStatus() != BookingStatus.BOOKED) {
            throw new RuntimeException("Invalid booking status");
        }

        if (booking.getStartTime() == null ||
                booking.getEndTime() == null) {
            throw new RuntimeException("Booking time is missing");
        }

        LocalDateTime now = LocalDateTime.now(INDIA_ZONE);

        if (now.isBefore(booking.getStartTime())) {
            throw new RuntimeException(
                    "Check-in is not available yet");
        }

        if (!now.isBefore(booking.getEndTime())) {
            throw new RuntimeException("Booking has expired");
        }

        LocalDateTime deadline =
                booking.getStartTime()
                        .plusMinutes(CHECK_IN_GRACE_MINUTES);

        // If the 15-minute grace period has passed,
        // cancel and save the booking instead of throwing an exception.
        if (now.isAfter(deadline)) {
            cancelNoShowBooking(booking);
            return bookingRepository.save(booking);
        }

        ParkingSlot slot = booking.getParkingSlot();

        if (slot == null) {
            throw new RuntimeException("Parking slot not found");
        }

        if (slot.getSlotStatus() == SlotStatus.OCCUPIED) {
            throw new RuntimeException(
                    "Parking slot is already occupied");
        }

        slot.setSlotStatus(SlotStatus.OCCUPIED);
        parkingSlotRepo.save(slot);

        booking.setStatus(BookingStatus.CHECKED_IN);

        return bookingRepository.save(booking);
    }

    // Cancel a no-show booking and keep slot status consistent.
    private void cancelNoShowBooking(Booking booking) {
        booking.setStatus(BookingStatus.CANCELLED);

        ParkingSlot slot = booking.getParkingSlot();

        if (slot != null) {
            boolean anotherCheckedInBooking =
                    bookingRepository
                            .existsByParkingSlotParkingSlotIdAndStatus(
                                    slot.getParkingSlotId(),
                                    BookingStatus.CHECKED_IN
                            );

            if (!anotherCheckedInBooking) {
                slot.setSlotStatus(SlotStatus.FREE);
                parkingSlotRepo.save(slot);
            }
        }
    }

    @Transactional
    public Booking checkOut(Long bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() ->
                        new RuntimeException("Booking not found"));

        if (booking.getStatus() != BookingStatus.CHECKED_IN) {
            throw new RuntimeException("Booking is not checked in");
        }

        ParkingSlot slot = booking.getParkingSlot();

        if (slot == null) {
            throw new RuntimeException("Parking slot not found");
        }

        slot.setSlotStatus(SlotStatus.FREE);
        parkingSlotRepo.save(slot);

        booking.setStatus(BookingStatus.COMPLETED);

        return bookingRepository.save(booking);
    }

    @Transactional
    public Booking cancelBooking(
            Long bookingId,
            Long loggedInUserId
    ) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() ->
                        new RuntimeException("Booking not found"));

        if (loggedInUserId == null) {
            throw new RuntimeException("User authentication required");
        }

        if (booking.getUser() == null ||
                !booking.getUser().getUserId().equals(loggedInUserId)) {
            throw new RuntimeException(
                    "You can cancel only your own booking");
        }

        if (booking.getStatus() == BookingStatus.CANCELLED) {
            throw new RuntimeException("Booking already cancelled");
        }

        if (booking.getStatus() == BookingStatus.COMPLETED) {
            throw new RuntimeException(
                    "Completed booking cannot be cancelled");
        }

        if (booking.getStatus() == BookingStatus.CHECKED_IN) {
            throw new RuntimeException(
                    "Checked-in booking cannot be cancelled");
        }

        booking.setStatus(BookingStatus.CANCELLED);

        return bookingRepository.save(booking);
    }

    public List<Booking> getMyBookings(Long userId) {
        if (userId == null) {
            throw new RuntimeException("User authentication required");
        }

        return bookingRepository.findByUserUserId(userId);
    }

    // Runs automatically every 60 seconds.
    @Scheduled(fixedDelay = 60000)
    @Transactional
    public void cancelExpiredNoShowBookings() {
        LocalDateTime now = LocalDateTime.now(INDIA_ZONE);

        LocalDateTime cutoff =
                now.minusMinutes(CHECK_IN_GRACE_MINUTES);

        List<Booking> expiredBookings =
                bookingRepository.findByStatusAndStartTimeLessThan(
                        BookingStatus.BOOKED,
                        cutoff
                );

        for (Booking booking : expiredBookings) {
            if (booking.getStartTime() == null) {
                continue;
            }

            LocalDateTime deadline =
                    booking.getStartTime()
                            .plusMinutes(CHECK_IN_GRACE_MINUTES);

            if (!deadline.isBefore(now)) {
                continue;
            }

            cancelNoShowBooking(booking);
            bookingRepository.save(booking);
        }
    }
}
