
package com.example.traffic_management_system.controller;

import com.example.traffic_management_system.entity.Booking;
import com.example.traffic_management_system.entity.BookingStatus;
import com.example.traffic_management_system.service.BookingService;
import com.example.traffic_management_system.service.QrCodeService;

import com.google.zxing.WriterException;

import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/bookings")
public class BookingController {

    private final BookingService bookingService;
    private final QrCodeService qrCodeService;

    public BookingController(
            BookingService bookingService,
            QrCodeService qrCodeService
    ) {
        this.bookingService = bookingService;
        this.qrCodeService = qrCodeService;
    }

    @PostMapping
    public Booking createBooking(
            @RequestBody Booking booking
    ) {
        String userId = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getName();

        return bookingService.createBooking(
                booking,
                Long.parseLong(userId)
        );
    }

    @PutMapping("/{id}/checkin")
    public Booking checkIn(@PathVariable Long id) {
        return bookingService.checkIn(id);
    }

    @PutMapping("/{id}/checkout")
    public Booking checkOut(@PathVariable Long id) {
        return bookingService.checkOut(id);
    }

    @GetMapping("/{id}/getbooking")
    public Booking getBookingById(@PathVariable Long id) {
        return bookingService.getBookingById(id);
    }

    @PutMapping("/{id}/cancelbooking")
    public Booking cancelBooking(@PathVariable Long id) {

        String userId = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getName();

        return bookingService.cancelBooking(
                id,
                Long.parseLong(userId)
        );
    }

    @GetMapping
    public List<Booking> getAllBookings() {
        return bookingService.getAllBookings();
    }

    // Verify QR code and check in the booking.
    @PostMapping("/verify-qr")
    @PreAuthorize("hasAnyRole('TRAFFIC_OFFICER', 'ADMIN')")
    public ResponseEntity<?> verifyQr(
            @RequestBody Map<String, String> request
    ) {
        try {
            String qrToken = request.get("qrToken");

            Booking booking =
                    bookingService.checkInByQrToken(qrToken);

            // Do not report a cancelled no-show booking as successful.
            if (booking.getStatus() == BookingStatus.CANCELLED) {
                return ResponseEntity.badRequest().body(Map.of(
                        "message",
                        "Check-in deadline expired. Booking has been cancelled.",
                        "bookingId",
                        booking.getBookingId(),
                        "vehicleNumber",
                        booking.getVehicleNumber(),
                        "status",
                        booking.getStatus().name()
                ));
            }

            return ResponseEntity.ok(Map.of(
                    "message",
                    "QR verified and check-in successful",
                    "bookingId",
                    booking.getBookingId(),
                    "vehicleNumber",
                    booking.getVehicleNumber(),
                    "status",
                    booking.getStatus().name()
            ));

        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(
                    Map.of("message", e.getMessage())
            );
        }
    }

    @GetMapping("/my-bookings")
    public List<Booking> getMyBookings() {

        String userId = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getName();

        return bookingService.getMyBookings(
                Long.parseLong(userId)
        );
    }

    // Generate QR image for booking owner.
    @GetMapping(
            value = "/{id}/qr",
            produces = MediaType.IMAGE_PNG_VALUE
    )
    public ResponseEntity<byte[]> getBookingQRCode(
            @PathVariable Long id
    ) throws WriterException, IOException {

        String userId = SecurityContextHolder
                .getContext()
                .getAuthentication()
                .getName();

        Long loggedInUserId = Long.parseLong(userId);

        Booking booking = bookingService.getBookingById(id);

        if (booking.getUser() == null ||
                !booking.getUser().getUserId().equals(loggedInUserId)) {
            return ResponseEntity.status(403).build();
        }

        if (booking.getQrToken() == null ||
                booking.getQrToken().isBlank()) {
            return ResponseEntity.notFound().build();
        }

        if (booking.getStatus() == null ||
                booking.getStatus() == BookingStatus.CANCELLED ||
                booking.getStatus() == BookingStatus.COMPLETED) {
            return ResponseEntity.badRequest().build();
        }

        byte[] qrImage = qrCodeService.generateQRCode(
                booking.getQrToken()
        );

        return ResponseEntity.ok()
                .header(
                        HttpHeaders.CACHE_CONTROL,
                        "no-store"
                )
                .contentType(MediaType.IMAGE_PNG)
                .body(qrImage);
    }
}
