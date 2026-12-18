import { useEffect, useState } from "react";
import {
  approveRequest,
  createRequest,
  fetchHealth,
  fetchMaterials,
  fetchMonthlyReport,
  fetchRequestDetail,
  fetchRequests,
  increaseRequestQuantity,
  issueRequest,
} from "./api/requestsApi";

const INITIAL_FORM = {
  materialId: "1",
  departmentName: "",
  neededDate: "2026-12-24",
  quantity: "10",
};

const STATUS_LABELS = {
  PENDING: "Chờ duyệt",
  APPROVED: "Đã duyệt",
  ISSUED: "Đã xuất",
  REJECTED: "Từ chối",
};

const CATEGORY_LABELS = {
  OFFICE: "Văn phòng phẩm",
  CLEANING: "Vệ sinh",
  IT: "Thiết bị tin học",
};

const money = (value) => `${Number(value || 0).toLocaleString("vi-VN")} VND`;

export default function App() {
  const [today, setToday] = useState("...");
  const [materials, setMaterials] = useState([]);
  const [requests, setRequests] = useState([]);
  const [form, setForm] = useState(INITIAL_FORM);
  const [filters, setFilters] = useState({ status: "", month: "" });
  const [banner, setBanner] = useState(null);
  const [selectedDetail, setSelectedDetail] = useState(null);
  const [increaseInput, setIncreaseInput] = useState("");
  const [deliveryTypes, setDeliveryTypes] = useState({});
  const [reportMonth, setReportMonth] = useState("2026-12");
  const [report, setReport] = useState(null);

  async function refreshList(nextFilters = filters) {
    try {
      const [healthData, requestsData, materialsData] = await Promise.all([
        fetchHealth(),
        fetchRequests(nextFilters),
        fetchMaterials(),
      ]);
      setToday(healthData.today);
      setRequests(requestsData.requests);
      setMaterials(materialsData.materials);
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  useEffect(() => {
    refreshList();
  }, []);

  async function handleCreate(event) {
    event.preventDefault();
    try {
      const data = await createRequest({
        ...form,
        materialId: Number(form.materialId),
        quantity: Number(form.quantity),
      });
      setBanner({ type: "ok", text: `Đã tạo yêu cầu #${data.request.id}` });
      setForm(INITIAL_FORM);
      await refreshList();
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  function changeFilter(field, value) {
    const next = { ...filters, [field]: value };
    setFilters(next);
    refreshList(next);
  }

  async function handleApprove(id) {
    try {
      await approveRequest(id);
      setBanner({ type: "ok", text: `Đã duyệt yêu cầu #${id}` });
      await refreshList();
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  async function handleViewDetail(id) {
    try {
      const data = await fetchRequestDetail(id);
      setSelectedDetail(data);
      setIncreaseInput(String(data.request.quantity + (data.request.material?.packSize || 1)));
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  async function handleIncrease(event) {
    event.preventDefault();
    if (!selectedDetail) return;
    try {
      const data = await increaseRequestQuantity(selectedDetail.request.id, Number(increaseInput));
      setSelectedDetail({ request: data.request, history: data.history });
      setBanner({ type: "ok", text: `Đã tăng số lượng #${data.request.id} (phí ${money(data.fee)})` });
      await refreshList();
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  async function handleIssue(id) {
    const deliveryType = deliveryTypes[id] || "PICKUP";
    try {
      const data = await issueRequest(id, deliveryType);
      setBanner({ type: "ok", text: `Đã xuất kho #${id} (tổng ${money(data.request.totalAmount)})` });
      await refreshList();
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  async function handleLoadReport(event) {
    event.preventDefault();
    try {
      const data = await fetchMonthlyReport(reportMonth);
      setReport(data);
    } catch (err) {
      setBanner({ type: "err", text: err.message });
    }
  }

  return (
    <div>
      <h1>StockRoom</h1>
      <div className="meta">Quản lý xuất kho vật tư · Ngày hệ thống: {today}</div>

      {banner && <div className={`banner ${banner.type}`}>{banner.text}</div>}

      <div className="card">
        <h3>Vật tư trong kho</h3>
        <table>
          <thead>
            <tr><th>ID</th><th>Vật tư</th><th>Loại</th><th>Quy cách</th><th>Đơn giá</th><th>Tồn kho</th></tr>
          </thead>
          <tbody>
            {materials.map((material) => (
              <tr key={material.id}>
                <td>{material.id}</td>
                <td>{material.name}</td>
                <td>{CATEGORY_LABELS[material.category] || material.category}</td>
                <td>{material.packSize} {material.unit}</td>
                <td>{money(material.unitPrice)}</td>
                <td>{material.stockQuantity} {material.unit}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3>Tạo yêu cầu xuất kho</h3>
        <form className="form-grid" onSubmit={handleCreate}>
          <select value={form.materialId} onChange={(e) => setForm({ ...form, materialId: e.target.value })}>
            {materials.map((material) => (
              <option key={material.id} value={material.id}>
                {material.name} (quy cách {material.packSize})
              </option>
            ))}
          </select>
          <input
            placeholder="Phòng ban"
            value={form.departmentName}
            onChange={(e) => setForm({ ...form, departmentName: e.target.value })}
          />
          <span />
          <label>
            Ngày cần <input type="date" value={form.neededDate} onChange={(e) => setForm({ ...form, neededDate: e.target.value })} />
          </label>
          <label>
            Số lượng <input type="number" min="1" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} />
          </label>
          <button type="submit">Tạo yêu cầu</button>
        </form>
      </div>

      <div className="card">
        <div className="filter-row">
          <select value={filters.status} onChange={(e) => changeFilter("status", e.target.value)}>
            <option value="">Tất cả trạng thái</option>
            {Object.entries(STATUS_LABELS).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </select>
          <input
            placeholder="Tháng (YYYY-MM)"
            value={filters.month}
            onChange={(e) => changeFilter("month", e.target.value)}
          />
        </div>
        <table>
          <thead>
            <tr>
              <th>ID</th><th>Vật tư</th><th>Phòng ban</th><th>Ngày cần</th><th>Số lượng</th><th>Tiền hàng</th><th>Trạng thái</th><th>Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {requests.map((request) => (
              <tr key={request.id}>
                <td>{request.id}</td>
                <td>{request.material?.name}</td>
                <td>{request.departmentName}</td>
                <td>{request.neededDate}</td>
                <td>{request.quantity}</td>
                <td>{money(request.baseAmount + request.addedAmount)}</td>
                <td>{STATUS_LABELS[request.status] || request.status}</td>
                <td>
                  <button type="button" onClick={() => handleViewDetail(request.id)}>Chi tiết</button>{" "}
                  {request.status === "PENDING" && (
                    <button type="button" onClick={() => handleApprove(request.id)}>Duyệt</button>
                  )}{" "}
                  {request.status === "APPROVED" && (
                    <>
                      <select
                        value={deliveryTypes[request.id] || "PICKUP"}
                        onChange={(e) => setDeliveryTypes({ ...deliveryTypes, [request.id]: e.target.value })}
                      >
                        <option value="PICKUP">PICKUP</option>
                        <option value="DOOR">DOOR</option>
                      </select>{" "}
                      <button type="button" onClick={() => handleIssue(request.id)}>Xuất kho</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedDetail && (
        <div className="card">
          <h3>Chi tiết yêu cầu #{selectedDetail.request.id}</h3>
          <p>
            Vật tư: {selectedDetail.request.material?.name} · Số lượng: {selectedDetail.request.quantity} ·
            Số lần tăng: {selectedDetail.request.modifyCount}/3 · Tổng thanh toán: {money(selectedDetail.request.totalAmount)}
          </p>
          {(selectedDetail.request.status === "PENDING" || selectedDetail.request.status === "APPROVED") && (
            <form className="filter-row" onSubmit={handleIncrease}>
              <input
                type="number"
                value={increaseInput}
                onChange={(e) => setIncreaseInput(e.target.value)}
                placeholder="Số lượng mới"
              />
              <button type="submit">Tăng số lượng</button>
            </form>
          )}
          <h4>Lịch sử tăng số lượng</h4>
          {selectedDetail.history.length === 0 ? (
            <p>Chưa có lịch sử tăng.</p>
          ) : (
            <table>
              <thead>
                <tr><th>ID</th><th>Cũ</th><th>Mới</th><th>Thêm</th><th>Phí</th><th>Ngày</th></tr>
              </thead>
              <tbody>
                {selectedDetail.history.map((log) => (
                  <tr key={log.id}>
                    <td>{log.id}</td><td>{log.oldQuantity}</td><td>{log.newQuantity}</td>
                    <td>{log.addedQuantity}</td><td>{money(log.fee)}</td><td>{log.createdAt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      <div className="card">
        <h3>Báo cáo tháng</h3>
        <form className="filter-row" onSubmit={handleLoadReport}>
          <input value={reportMonth} onChange={(e) => setReportMonth(e.target.value)} placeholder="YYYY-MM" />
          <button type="submit">Xem báo cáo</button>
        </form>
        {report && (
          <div>
            <p>
              Tháng {report.month}: {report.totalRequests} phiếu · {report.totalQuantity} đơn vị ·
              Tiền hàng {money(report.totalBaseAndAdded)} · Phí QL {money(report.totalHandlingFee)} ·
              Phí giao {money(report.totalDeliveryFee)} · Tổng {money(report.totalAmount)}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
