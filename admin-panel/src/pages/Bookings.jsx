import { useEffect, useState, useCallback, useMemo } from "react";
import { Typography, Table, Button, Modal, Select, Tag, Space, Popconfirm, Descriptions, Input, message, } from "antd";
import { EyeOutlined, DeleteOutlined, SearchOutlined } from "@ant-design/icons";
import _get from 'lodash/get';
import _map from 'lodash/map';
import _filter from 'lodash/filter';
import _trim from 'lodash/trim';
import _toLower from 'lodash/toLower';
import { getBookings, updateBookingStatus, updateBookingPayment, deleteBooking, } from "../services/api";
import { getSocket } from "../socket/socketClient";

const { Title } = Typography;

const bookingStatusConfig = {
  pending: { color: "orange", text: "Pending" },
  confirmed: { color: "blue", text: "Confirmed" },
  in_progress: { color: "processing", text: "In Progress" },
  completed: { color: "green", text: "Completed" },
  cancelled: { color: "red", text: "Cancelled" },
};

const paymentStatusConfig = {
  pending: { color: "orange", text: "Pending" },
  paid: { color: "green", text: "Paid" },
  refunded: { color: "red", text: "Refunded" },
};

const formatDate = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })
    : "-";

const formatDateTime = (date) =>
  date
    ? new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
    : "-";

const formatAmount = (amt) =>
  amt != null ? `₹${Number(amt).toLocaleString("en-IN")}` : "₹0";

const Bookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState(undefined);
  const [paymentFilter, setPaymentFilter] = useState(undefined);
  const [detailOpen, setDetailOpen] = useState(false);
  const [detailBooking, setDetailBooking] = useState(null);
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelId, setCancelId] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (paymentFilter) params.paymentStatus = paymentFilter;
      const data = await getBookings(params);
      if (_get(data, 'success')) {
        setBookings(_map(_get(data, 'bookings', []), (b) => ({ ...b, key: b._id })));
      }
    } catch {
      message.error("Failed to load bookings");
    } finally {
      setLoading(false);
    }
  }, [statusFilter, paymentFilter]);

  useEffect(() => {
    fetchBookings();
  }, [fetchBookings]);

  useEffect(() => {
    const socket = getSocket();
    const onNewBooking = () => {
      fetchBookings();
    };
    socket.on("newBooking", onNewBooking);
    return () => {
      socket.off("newBooking", onNewBooking);
    };
  }, [fetchBookings]);

  const handleStatusChange = async (id, status) => {
    try {
      await updateBookingStatus(id, status);
      message.success(`Booking ${status.replace("_", " ")}`);
      fetchBookings();
      if (_get(detailBooking, '_id') === id) {
        setDetailBooking((prev) => (prev ? { ...prev, status } : prev));
      }
    } catch {
      message.error("Failed to update status");
    }
  };

  const handleCancelConfirm = async () => {
    if (!cancelId) return;
    try {
      await updateBookingStatus(cancelId, "cancelled", cancelReason);
      message.success("Booking cancelled");
      setCancelModalOpen(false);
      setCancelId(null);
      setCancelReason("");
      fetchBookings();
    } catch {
      message.error("Failed to cancel booking");
    }
  };

  const handlePaymentChange = async (id, paymentStatus) => {
    try {
      await updateBookingPayment(id, paymentStatus);
      message.success(`Payment marked as ${paymentStatus}`);
      fetchBookings();
      if (_get(detailBooking, '_id') === id) {
        setDetailBooking((prev) => (prev ? { ...prev, paymentStatus } : prev));
      }
    } catch {
      message.error("Failed to update payment");
    }
  };

  const handleDelete = async (id) => {
    try {
      await deleteBooking(id);
      message.success("Booking deleted");
      fetchBookings();
    } catch {
      message.error("Failed to delete booking");
    }
  };

  const openDetail = (record) => {
    setDetailBooking(record);
    setDetailOpen(true);
  };

  const filteredBookings = useMemo(() => {
    const q = _toLower(_trim(searchQuery));
    if (!q) return bookings;
    return _filter(bookings, (b) => {
      const idStr = b._id ? _toLower(String(b._id)) : "";
      const custName = b.customer?.name ? _toLower(b.customer.name) : "";
      const custMobile = b.customer?.mobile
        ? _toLower(String(b.customer.mobile))
        : "";
      const provName = b.provider?.name ? _toLower(b.provider.name) : "";
      const provMobile = b.provider?.mobile
        ? _toLower(String(b.provider.mobile))
        : "";
      const servName = b.service?.name ? _toLower(b.service.name) : "";
      const statusText = bookingStatusConfig[b.status]?.text
        ? _toLower(bookingStatusConfig[b.status].text)
        : "";
      const paymentText = paymentStatusConfig[b.paymentStatus]?.text
        ? _toLower(paymentStatusConfig[b.paymentStatus].text)
        : "";
      return (
        idStr.includes(q) ||
        custName.includes(q) ||
        custMobile.includes(q) ||
        provName.includes(q) ||
        provMobile.includes(q) ||
        servName.includes(q) ||
        statusText.includes(q) ||
        paymentText.includes(q)
      );
    });
  }, [bookings, searchQuery]);

  const columns = [
    {
      title: "Booking ID",
      dataIndex: "_id",
      key: "_id",
      width: 100,
      ellipsis: true,
      render: (id) => (
        <span style={{ fontFamily: "monospace", fontSize: 12 }}>
          {id?.slice(-8)}
        </span>
      ),
    },
    {
      title: "Customer",
      dataIndex: "customer",
      key: "customer",
      ellipsis: true,
      render: (c) => (c ? `${c.name} (${c.mobile})` : "-"),
    },
    {
      title: "Provider",
      dataIndex: "provider",
      key: "provider",
      ellipsis: true,
      render: (p) => (p ? `${p.name} (${p.mobile})` : "-"),
    },
    {
      title: "Service",
      dataIndex: "service",
      key: "service",
      ellipsis: true,
      render: (s) => (s ? <Tag color="blue">{s.name}</Tag> : "-"),
    },
    {
      title: "Scheduled",
      dataIndex: "scheduledDate",
      key: "scheduledDate",
      width: 120,
      sorter: (a, b) => new Date(a.scheduledDate) - new Date(b.scheduledDate),
      render: formatDate,
    },
    {
      title: "Amount",
      dataIndex: "totalAmount",
      key: "amount",
      width: 100,
      sorter: (a, b) => (_get(a, 'totalAmount', 0) - _get(b, 'totalAmount', 0)),
      render: (val, record) => formatAmount(record?.totalAmount ?? record?.amount ?? val),
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      width: 120,
      filters: _map(Object.entries(bookingStatusConfig), ([k, v]) => ({
        text: v.text,
        value: k,
      })),
      onFilter: (value, record) => record.status === value,
      render: (status) => {
        const cfg = bookingStatusConfig[status] || {
          color: "default",
          text: status,
        };
        return <Tag color={cfg.color}>{cfg.text}</Tag>;
      },
    },
    {
      title: "Payment",
      dataIndex: "paymentStatus",
      key: "paymentStatus",
      width: 100,
      filters: _map(Object.entries(paymentStatusConfig), ([k, v]) => ({
        text: v.text,
        value: k,
      })),
      onFilter: (value, record) => record.paymentStatus === value,
      render: (ps) => {
        const cfg = paymentStatusConfig[ps] || { color: "default", text: ps };
        return <Tag color={cfg.color}>{cfg.text}</Tag>;
      },
    },
    {
      title: "Actions",
      key: "actions",
      width: 160,
      render: (_, record) => (
        <Space size="small">
          <Button
            type="link"
            icon={<EyeOutlined />}
            size="small"
            onClick={() => openDetail(record)}
          />
          <Popconfirm
            title="Delete this booking?"
            onConfirm={() => handleDelete(record._id)}
            okText="Yes"
            cancelText="No"
          >
            <Button type="link" danger icon={<DeleteOutlined />} size="small" />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
          flexWrap: "wrap",
          gap: 8,
        }}
      >
        <Title level={4} style={{ margin: 0 }}>
          Bookings
        </Title>
        <Space wrap>
          <Select
            placeholder="Booking status"
            allowClear
            value={statusFilter}
            onChange={(val) => setStatusFilter(val)}
            style={{ width: 160 }}
            options={_map(Object.entries(bookingStatusConfig), ([k, v]) => ({
              value: k,
              label: v.text,
            }))}
          />
          <Select
            placeholder="Payment status"
            allowClear
            value={paymentFilter}
            onChange={(val) => setPaymentFilter(val)}
            style={{ width: 160 }}
            options={_map(Object.entries(paymentStatusConfig), ([k, v]) => ({
              value: k,
              label: v.text,
            }))}
          />
        </Space>
      </div>

      <Input
        placeholder="Search by booking ID, customer, provider, service or status"
        prefix={<SearchOutlined style={{ color: "#bfbfbf" }} />}
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        allowClear
        style={{ marginBottom: 16, maxWidth: 480 }}
      />

      <Table
        columns={columns}
        dataSource={filteredBookings}
        loading={loading}
        pagination={{
          pageSize: 10,
          showSizeChanger: false,
          showTotal: (t) => `Total ${t} bookings`,
        }}
        size="middle"
        bordered
        scroll={{ x: 1100 }}
      />

      {/* Detail Modal */}
      <Modal
        title="Booking Details"
        open={detailOpen}
        onCancel={() => {
          setDetailOpen(false);
          setDetailBooking(null);
        }}
        footer={null}
        width={680}
        destroyOnHidden
      >
        {detailBooking && (
          <>
            <Descriptions
              column={2}
              bordered
              size="small"
              style={{ marginBottom: 16 }}
            >
              <Descriptions.Item label="Booking ID">
                <span style={{ fontFamily: "monospace" }}>
                  {detailBooking._id}
                </span>
              </Descriptions.Item>
              <Descriptions.Item label="Scheduled Date">
                {formatDate(detailBooking.scheduledDate)}
              </Descriptions.Item>
              <Descriptions.Item label="Customer">
                {detailBooking.customer
                  ? `${detailBooking.customer.name} (${detailBooking.customer.mobile})`
                  : "-"}
              </Descriptions.Item>
              <Descriptions.Item label="Provider">
                {detailBooking.provider
                  ? `${detailBooking.provider.name} (${detailBooking.provider.mobile})`
                  : "-"}
              </Descriptions.Item>
              <Descriptions.Item label="Service">
                {detailBooking.service ? detailBooking.service.name : "-"}
              </Descriptions.Item>
              <Descriptions.Item label="Category">
                {_get(detailBooking, 'service.category', '').replace("_", " ") || "-"}
              </Descriptions.Item>
              <Descriptions.Item label="Address" span={2}>
                {_get(detailBooking, 'address', '') || "-"}
              </Descriptions.Item>
              <Descriptions.Item label="Farm Area">
                {detailBooking.farmArea
                  ? `${detailBooking.farmArea} acres`
                  : "-"}
              </Descriptions.Item>
              <Descriptions.Item label="Amount">
                {formatAmount(_get(detailBooking, 'totalAmount') ?? _get(detailBooking, 'amount'))}
              </Descriptions.Item>
              <Descriptions.Item label="Status">
                <Tag color={bookingStatusConfig[detailBooking.status]?.color}>
                  {bookingStatusConfig[detailBooking.status]?.text}
                </Tag>
              </Descriptions.Item>
              <Descriptions.Item label="Payment">
                <Tag
                  color={
                    paymentStatusConfig[detailBooking.paymentStatus]?.color
                  }
                >
                  {paymentStatusConfig[detailBooking.paymentStatus]?.text}
                </Tag>
              </Descriptions.Item>
              {detailBooking.paymentId && (
                <Descriptions.Item label="Payment ID" span={2}>
                  <span style={{ fontFamily: "monospace" }}>
                    {detailBooking.paymentId}
                  </span>
                </Descriptions.Item>
              )}
              {detailBooking.notes && (
                <Descriptions.Item label="Notes" span={2}>
                  {detailBooking.notes}
                </Descriptions.Item>
              )}
              {detailBooking.rating > 0 && (
                <Descriptions.Item label="Rating">
                  {detailBooking.rating}/5
                </Descriptions.Item>
              )}
              {detailBooking.review && (
                <Descriptions.Item
                  label="Review"
                  span={detailBooking.rating > 0 ? 1 : 2}
                >
                  {detailBooking.review}
                </Descriptions.Item>
              )}
              {detailBooking.cancelReason && (
                <Descriptions.Item label="Cancel Reason" span={2}>
                  {detailBooking.cancelReason}
                </Descriptions.Item>
              )}
              <Descriptions.Item label="Created">
                {formatDateTime(detailBooking.createdAt)}
              </Descriptions.Item>
              <Descriptions.Item label="Updated">
                {formatDateTime(detailBooking.updatedAt)}
              </Descriptions.Item>
            </Descriptions>

            {/* Status Actions */}
            {detailBooking.status !== "completed" &&
              detailBooking.status !== "cancelled" && (
                <div
                  style={{
                    display: "flex",
                    gap: 8,
                    flexWrap: "wrap",
                    marginBottom: 12,
                  }}
                >
                  <span style={{ lineHeight: "32px", fontWeight: 500 }}>
                    Update Status:
                  </span>
                  {detailBooking.status === "pending" && (
                    <Button
                      size="small"
                      type="primary"
                      onClick={() =>
                        handleStatusChange(detailBooking._id, "confirmed")
                      }
                    >
                      Confirm
                    </Button>
                  )}
                  {(detailBooking.status === "pending" ||
                    detailBooking.status === "confirmed") && (
                      <Button
                        size="small"
                        style={{
                          background: "#1890ff",
                          color: "#fff",
                          borderColor: "#1890ff",
                        }}
                        onClick={() =>
                          handleStatusChange(detailBooking._id, "in_progress")
                        }
                      >
                        In Progress
                      </Button>
                    )}
                  {(detailBooking.status === "confirmed" ||
                    detailBooking.status === "in_progress") && (
                      <Button
                        size="small"
                        style={{
                          background: "#52c41a",
                          color: "#fff",
                          borderColor: "#52c41a",
                        }}
                        onClick={() =>
                          handleStatusChange(detailBooking._id, "completed")
                        }
                      >
                        Complete
                      </Button>
                    )}
                  <Button
                    size="small"
                    danger
                    onClick={() => {
                      setCancelId(detailBooking._id);
                      setCancelReason("");
                      setCancelModalOpen(true);
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              )}

            {/* Payment Actions */}
            {detailBooking.paymentStatus !== "paid" &&
              detailBooking.status !== "cancelled" && (
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <span style={{ lineHeight: "32px", fontWeight: 500 }}>
                    Payment:
                  </span>
                  <Button
                    size="small"
                    style={{
                      background: "#52c41a",
                      color: "#fff",
                      borderColor: "#52c41a",
                    }}
                    onClick={() =>
                      handlePaymentChange(detailBooking._id, "paid")
                    }
                  >
                    Mark Paid
                  </Button>
                </div>
              )}
            {detailBooking.paymentStatus === "paid" && (
              <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                <span style={{ lineHeight: "32px", fontWeight: 500 }}>
                  Payment:
                </span>
                <Button
                  size="small"
                  danger
                  onClick={() =>
                    handlePaymentChange(detailBooking._id, "refunded")
                  }
                >
                  Refund
                </Button>
              </div>
            )}
          </>
        )}
      </Modal>

      {/* Cancel Reason Modal */}
      <Modal
        title="Cancel Booking"
        open={cancelModalOpen}
        onCancel={() => {
          setCancelModalOpen(false);
          setCancelId(null);
          setCancelReason("");
        }}
        onOk={handleCancelConfirm}
        okText="Cancel Booking"
        okButtonProps={{ danger: true }}
        destroyOnHidden
      >
        <p>Are you sure you want to cancel this booking?</p>
        <Input.TextArea
          rows={3}
          placeholder="Reason for cancellation (optional)"
          value={cancelReason}
          onChange={(e) => setCancelReason(e.target.value)}
        />
      </Modal>
    </div>
  );
};

export default Bookings;