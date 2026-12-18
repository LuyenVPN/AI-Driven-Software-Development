package com.stockroom.service;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

import com.stockroom.dto.CreateIssueRequest;
import com.stockroom.exception.ApiException;
import com.stockroom.model.*;
import com.stockroom.repository.IssueRequestRepository;
import com.stockroom.repository.MaterialRepository;
import com.stockroom.repository.QuantityIncreaseLogRepository;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

@ExtendWith(MockitoExtension.class)
class IssueRequestServiceTest {
  @Mock private IssueRequestRepository issueRequestRepository;
  @Mock private MaterialRepository materialRepository;
  @Mock private QuantityIncreaseLogRepository quantityIncreaseLogRepository;

  private IssueRequestService service;

  @BeforeEach
  void setUp() {
    service = new IssueRequestService(
        issueRequestRepository,
        materialRepository,
        quantityIncreaseLogRepository,
        "2026-12-18");
  }

  private Material material(Long id, MaterialCategory cat, int packSize, int unitPrice, int stock) {
    Material m = new Material();
    m.setId(id);
    m.setName("Material " + id);
    m.setCategory(cat);
    m.setUnit("unit");
    m.setPackSize(packSize);
    m.setUnitPrice(unitPrice);
    m.setStockQuantity(stock);
    return m;
  }

  private IssueRequest request(Long id, Material m, LocalDate neededDate, int qty, RequestStatus status) {
    IssueRequest r = new IssueRequest();
    r.setId(id);
    r.setMaterial(m);
    r.setDepartmentName("Ke toan");
    r.setNeededDate(neededDate);
    r.setQuantity(qty);
    r.setUnitPrice(m.getUnitPrice());
    r.setBaseAmount(qty * m.getUnitPrice());
    r.setStatus(status);
    return r;
  }

  @Test
  void createRequest_rejectsNonMultipleOfPackSize() {
    Material paper = material(1L, MaterialCategory.OFFICE, 5, 72000, 150);
    when(materialRepository.findById(1L)).thenReturn(Optional.of(paper));

    CreateIssueRequest payload = new CreateIssueRequest();
    payload.setMaterialId(1L);
    payload.setDepartmentName("Ke toan");
    payload.setNeededDate("2026-12-20");
    payload.setQuantity(7);

    ApiException ex = assertThrows(ApiException.class, () -> service.createRequest(payload));
    assertEquals(HttpStatus.BAD_REQUEST, ex.getStatus());
  }

  @Test
  void listRequests_filtersByYearAndMonthStrictly() {
    Material paper = material(1L, MaterialCategory.OFFICE, 5, 72000, 150);
    IssueRequest dec2026 = request(1L, paper, LocalDate.of(2026, 12, 20), 10, RequestStatus.PENDING);
    IssueRequest dec2025 = request(20L, paper, LocalDate.of(2025, 12, 10), 50, RequestStatus.ISSUED);
    when(issueRequestRepository.findAllByOrderByIdAsc()).thenReturn(List.of(dec2026, dec2025));

    List<IssueRequest> res = service.listRequests(null, "2026-12");
    assertEquals(1, res.size());
    assertEquals(1L, res.get(0).getId());

    ApiException badMonth = assertThrows(ApiException.class, () -> service.listRequests(null, "2026-13"));
    assertEquals(HttpStatus.BAD_REQUEST, badMonth.getStatus());
  }

  @Test
  void approveRequest_checksNotFoundAndPastNeededDate() {
    when(issueRequestRepository.findById(999L)).thenReturn(Optional.empty());
    ApiException notFound = assertThrows(ApiException.class, () -> service.approveRequest(999L));
    assertEquals(HttpStatus.NOT_FOUND, notFound.getStatus());

    Material cleaner = material(4L, MaterialCategory.CLEANING, 4, 52000, 60);
    IssueRequest past = request(3L, cleaner, LocalDate.of(2026, 12, 17), 8, RequestStatus.PENDING);
    when(issueRequestRepository.findById(3L)).thenReturn(Optional.of(past));
    ApiException conflict = assertThrows(ApiException.class, () -> service.approveRequest(3L));
    assertEquals(HttpStatus.CONFLICT, conflict.getStatus());
  }

  @Test
  void increaseQuantity_calculatesTieredFeesAndEnforcesLimit() {
    Material tissue = material(5L, MaterialCategory.CLEANING, 10, 6000, 400);
    IssueRequest r = request(5L, tissue, LocalDate.of(2026, 12, 23), 100, RequestStatus.APPROVED);
    when(issueRequestRepository.findById(5L)).thenReturn(Optional.of(r));
    when(issueRequestRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));
    when(quantityIncreaseLogRepository.findByRequestIdOrderByIdAsc(5L)).thenReturn(List.of());

    // Add 50 units: 20*6000 + 20*5400 + 10*4800 = 120000 + 108000 + 48000 = 276000
    Map<String, Object> res = service.increaseQuantity(5L, 150);
    assertEquals(276000, res.get("fee"));
    assertEquals(150, r.getQuantity());
    assertEquals(1, r.getModifyCount());

    // 4th increase rejected when modifyCount == 3
    r.setModifyCount(3);
    ApiException maxLimit = assertThrows(ApiException.class, () -> service.increaseQuantity(5L, 160));
    assertEquals(HttpStatus.CONFLICT, maxLimit.getStatus());
  }

  @Test
  void issueRequest_appliesHandlingFeeDeliveryFeeAndRejectsInsufficientStock() {
    Material gloves = material(6L, MaterialCategory.CLEANING, 2, 18000, 30);
    IssueRequest insufficient = request(8L, gloves, LocalDate.of(2026, 12, 24), 40, RequestStatus.APPROVED);
    when(issueRequestRepository.findById(8L)).thenReturn(Optional.of(insufficient));
    ApiException noStock = assertThrows(ApiException.class, () -> service.issueRequest(8L, "PICKUP"));
    assertEquals(HttpStatus.CONFLICT, noStock.getStatus());
    assertEquals(30, gloves.getStockQuantity());

    // Minimum handling fee 10000 + DOOR fee 30000 when subtotal < 2,000,000
    Material pen = material(2L, MaterialCategory.OFFICE, 10, 4000, 300);
    IssueRequest smallOrder = request(2L, pen, LocalDate.of(2026, 12, 22), 50, RequestStatus.APPROVED);
    when(issueRequestRepository.findById(2L)).thenReturn(Optional.of(smallOrder));
    when(issueRequestRepository.save(any())).thenAnswer(inv -> inv.getArgument(0));

    IssueRequest issuedSmall = service.issueRequest(2L, "DOOR");
    assertEquals(10000, issuedSmall.getHandlingFee());
    assertEquals(30000, issuedSmall.getDeliveryFee());
    assertEquals(240000, issuedSmall.getTotalAmount());
    assertEquals(250, pen.getStockQuantity());

    // Free DOOR delivery when subtotal >= 2,000,000 and floored 2% handling fee
    Material mouse = material(7L, MaterialCategory.IT, 1, 250000, 25);
    IssueRequest bigOrder = request(4L, mouse, LocalDate.of(2026, 12, 21), 10, RequestStatus.APPROVED);
    when(issueRequestRepository.findById(4L)).thenReturn(Optional.of(bigOrder));
    IssueRequest issuedBig = service.issueRequest(4L, "DOOR");
    assertEquals(50000, issuedBig.getHandlingFee());
    assertEquals(0, issuedBig.getDeliveryFee());
    assertEquals(2550000, issuedBig.getTotalAmount());
  }

  @Test
  void monthlyReport_aggregatesIssuedRequestsByMonth() {
    Material paper = material(1L, MaterialCategory.OFFICE, 5, 72000, 150);
    IssueRequest r1 = request(13L, paper, LocalDate.of(2026, 12, 2), 40, RequestStatus.ISSUED);
    r1.setHandlingFee(57000);
    r1.setDeliveryFee(0);
    r1.setTotalAmount(2937000);
    r1.setIssuedDate(LocalDate.of(2026, 12, 2));

    IssueRequest r2025 = request(20L, paper, LocalDate.of(2025, 12, 10), 50, RequestStatus.ISSUED);
    r2025.setHandlingFee(72000);
    r2025.setDeliveryFee(0);
    r2025.setTotalAmount(3672000);
    r2025.setIssuedDate(LocalDate.of(2025, 12, 10));

    when(issueRequestRepository.findAllByOrderByIdAsc()).thenReturn(List.of(r1, r2025));

    Map<String, Object> report = service.getMonthlyReport("2026-12");
    assertEquals("2026-12", report.get("month"));
    assertEquals(1, report.get("totalRequests"));
    assertEquals(2937000, report.get("totalAmount"));
  }
}
