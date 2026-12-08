import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useLocation } from "react-router-dom";
import { Collapse, Empty } from "antd";
import {
    ClockCircleOutlined,
    ShoppingOutlined,
    CheckCircleOutlined,
    ExclamationCircleOutlined
} from "@ant-design/icons";
import dayjs from "dayjs";
import "../style/order.css";

import invoice from "../assets/invoice.png";
import Arrow from "../assets/arrow.png";
import down from "../assets/down.png";
import up from "../assets/up.png";

import { getOrders, getCurrentUser } from "../utils/api";
import { convertIdr } from "../utils/curency";

function OrderList({ status: propStatus, isEmbedded = false }) {
    const { t } = useTranslation();

    const getStatusLabel = (s) => {
        switch (s) {
            case "On Process": return t("order.onProcess");
            case "Need Pick-up": return t("order.needPickup");
            case "Done": return t("order.done");
            default: return s;
        }
    };

    // Helper untuk merender pill status badge seperti di Barokah POS
    const renderStatusBadge = (status) => {
        switch (status) {
            case "On Process":
                return (
                    <span className="pos-status-badge pos-status-on-process">
                        <ClockCircleOutlined /> On Process
                    </span>
                );
            case "Need Pick-up":
                return (
                    <span className="pos-status-badge pos-status-need-pickup">
                        <ShoppingOutlined /> Need Pick-up
                    </span>
                );
            case "Done":
                return (
                    <span className="pos-status-badge pos-status-done">
                        <CheckCircleOutlined /> Done
                    </span>
                );
            default:
                return <span className="pos-status-badge">{status}</span>;
        }
    };

    const [loading, setLoading] = useState(false);
    const [allOrders, setAllOrders] = useState([]);
    const [dataFilter, setDataFilter] = useState([]);

    const location = useLocation();
    const status = propStatus ?? location.state?.status ?? "On Process";
    const [tabActive, setTabActive] = useState(status);

    useEffect(() => {
        setTabActive(status);
        filter_order(status, allOrders);
    }, [status]);

    const navigate = useNavigate();
    function back() {
        navigate("/profile/");
    }

    // Ambil pesanan online dari API yang sesuai dengan ID user yang sedang login
    const fetchUserOrders = async () => {
        setLoading(true);
        try {
            const user = await getCurrentUser();
            const userId = user?.id || localStorage.getItem("user_id");

            if (!userId) {
                setAllOrders([]);
                setDataFilter([]);
                return;
            }

            const response = await getOrders({
                order_type: "online",
                customer: userId,
                customer_id: userId
            });
            const data = response?.data || [];

            const formatted = data.map((order) => {
                const dateObj = dayjs(order.created_at);
                const tanggal = dateObj.isValid() ? dateObj.format("YYYY-MM-DD") : (order.created_at || "-");
                const jam = dateObj.isValid() ? dateObj.format("HH:mm:ss") : "00:00:00";

                const mappedItems = Array.isArray(order.items) && order.items.length > 0
                    ? order.items.map((it) => ({
                        id: it.id || it.product?.id,
                        nama: it.product?.name || `Produk #${it.id}`,
                        price: it.product?.price || (it.price && it.quantity ? it.price / it.quantity : it.price) || 0,
                        category: it.product?.category || "Umum",
                        img: it.product?.image || null,
                        quantity: it.quantity || 1,
                    }))
                    : [];

                const subtotal = mappedItems.reduce((acc, it) => acc + it.price * it.quantity, 0);
                const discount = order.discount
                const voucher = order.voucher
                const total = order.total
                return {
                    id: order.id,
                    customer: order.customer_id || order.customer,
                    customer_name: order.customer_name || null,
                    invoice: order.invoice,
                    status: order.status || "On Process",
                    tanggal: tanggal,
                    jam: jam,
                    subtotal: subtotal,
                    discount: discount,
                    voucher: voucher,
                    total: total,
                    items: mappedItems,
                };
            });

            setAllOrders(formatted);
            localStorage.setItem("online_orders", JSON.stringify(formatted));
            filter_order(tabActive, formatted);
        } catch (error) {
            console.error("Gagal mengambil data order dari API:", error);
            const saved = localStorage.getItem("online_orders");
            if (saved) {
                try {
                    const parsed = JSON.parse(saved);
                    setAllOrders(parsed);
                    filter_order(tabActive, parsed);
                } catch (e) {
                    console.error("Gagal parse cache orders:", e);
                }
            }
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUserOrders();

        const handleStorage = (e) => {
            if (e.key === "online_orders" && e.newValue) {
                try {
                    const parsed = JSON.parse(e.newValue);
                    setAllOrders(parsed);
                    filter_order(tabActive, parsed);
                } catch (err) {
                    console.error(err);
                }
            }
        };

        const handleCustomUpdate = () => {
            fetchUserOrders();
        };

        window.addEventListener("storage", handleStorage);
        window.addEventListener("online_orders_updated", handleCustomUpdate);
        return () => {
            window.removeEventListener("storage", handleStorage);
            window.removeEventListener("online_orders_updated", handleCustomUpdate);
        };
    }, []);

    function filter_order(param, sourceOrders = allOrders) {
        const data_order = sourceOrders.filter((item) => item.status === param);
        setDataFilter(data_order);
    }

    useEffect(() => {
        filter_order(tabActive, allOrders);
    }, [allOrders, tabActive]);

    // Build collapse items mengikuti struktur Barokah POS
    const collapseItems = dataFilter.map((order) => {
        console.log(order)
        console.log(order)
        const totalItemsQty = order.items.reduce((acc, it) => acc + (it.quantity || 1), 0);
        const orderSubtotal = order.subtotal
        const orderDiscount = order.discount
        const orderVoucher = order.voucher
        const orderTotal = order.total

        return {
            key: order.id,
            label: (
                <div className="pos-order-header">
                    <div className="pos-order-header-left">
                        <div className="pos-icon-box">
                            <img src={invoice} alt="invoice" />
                        </div>
                        <div className="pos-order-info">
                            <div className="pos-order-header-top">
                                <span className="pos-order-invoice">{order.invoice}</span>
                            </div>
                            <div className="pos-order-date">
                                <span>{order.tanggal} • {order.jam}</span>
                                {renderStatusBadge(order.status)}
                            </div>
                        </div>
                    </div>
                    <div className="pos-order-header-right">
                        <div className="pos-order-summary-chip">
                            <div className="pos-order-item-count">{totalItemsQty} Barang</div>
                            <div className="pos-order-total-price">{convertIdr(orderTotal)}</div>
                        </div>
                    </div>
                </div>
            ),

            children: (
                <div className="pos-order-body">
                    {/* Items table */}
                    <div className="pos-items-table">
                        <div className="pos-items-table-header">
                            <div>Nama Produk</div>
                            <div>Harga</div>
                            <div>Jumlah</div>
                            <div>Subtotal</div>
                        </div>
                        {order.items.map((item, idx) => (
                            <div key={item.id || idx} className="pos-item-row">
                                <div className="pos-item-product">
                                    {item.img && <img src={item.img} alt={item.nama} className="pos-item-img" />}
                                    <span>{item.nama}</span>
                                </div>
                                <div className="pos-item-price">{convertIdr(item.price || 0)}</div>
                                <div className="pos-item-qty">{item.quantity}x</div>
                                <div className="pos-item-subtotal">{convertIdr((item.price || 0) * item.quantity)}</div>
                            </div>
                        ))}
                    </div>

                    {/* Total Bar */}
                    <div className="pos-order-details">
                        <div className="pos-order-detail">
                            <span>Subtotal:</span>
                            <span className="pos-total-amount">{convertIdr(orderSubtotal)}</span>
                        </div>
                        <div className="pos-order-detail">
                            <span>Discount:</span>
                            <span className="pos-total-amount">- {convertIdr(orderDiscount)}</span>
                        </div>
                        <div className="pos-order-detail">
                            <span>Voucher:</span>
                            <span className="pos-total-amount">- {convertIdr(orderVoucher)}</span>
                        </div>
                        <div className="pos-order-detail">
                            <span>Total Pembayaran:</span>
                            <span className="pos-total-amount">{convertIdr(orderTotal)}</span>
                        </div>
                    </div>

                    {/* Customer Status Guide Box */}
                    <div className="pos-cashier-action-box">
                        <div className="pos-action-guide">
                            {order.status === "On Process" && (
                                <>
                                    <ExclamationCircleOutlined />
                                    <span>
                                        Pesanan Anda sedang disiapkan oleh tim gerai B-Mart. Mohon menunggu hingga pesanan siap diambil.
                                    </span>
                                </>
                            )}
                            {order.status === "Need Pick-up" && (
                                <>
                                    <ExclamationCircleOutlined />
                                    <span>
                                        Pesanan sudah siap! Silakan tunjukkan nomor invoice <b>{order.invoice}</b> ke kasir saat mengambil pesanan di gerai.
                                    </span>
                                </>
                            )}
                            {order.status === "Done" && (
                                <>
                                    <ExclamationCircleOutlined />
                                    <span>
                                        Pesanan telah selesai diambil. Terima kasih telah berbelanja di B-Mart!
                                    </span>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            ),
        };
    });

    // Hitung jumlah pesanan per status untuk badge tabs
    const countOnProcess = allOrders.filter((o) => o.status === "On Process").length;
    const countNeedPickup = allOrders.filter((o) => o.status === "Need Pick-up").length;
    const countDone = allOrders.filter((o) => o.status === "Done").length;

    const tabs = [
        { value: "On Process", label: t("order.onProcess"), count: countOnProcess },
        { value: "Need Pick-up", label: t("order.needPickup"), count: countNeedPickup },
        { value: "Done", label: t("order.done"), count: countDone },
    ];

    return (
        <div className={`order-container ${isEmbedded ? "order-embedded" : ""}`}>
            <div className="container">
                {!isEmbedded && (
                    <div className="profile-header">
                        <img className="icon" src={Arrow} alt="" onClick={back} />
                        <h3>{t("order.title")}</h3>
                    </div>
                )}

                {/* TAB Navigation with Badges */}
                <div className="tabs">
                    {tabs.map((tab) => (
                        <div
                            key={tab.value}
                            className={`tab ${tabActive === tab.value ? "active" : ""}`}
                            onClick={() => {
                                filter_order(tab.value);
                                setTabActive(tab.value);
                            }}
                        >
                            <span>{tab.label}</span>
                            <span className="tab-badge">{tab.count}</span>
                        </div>
                    ))}
                </div>

                {/* Dropdown / Collapse Section */}
                {dataFilter.length === 0 ? (
                    <div className="pos-empty-container">
                        <Empty
                            description={`Belum ada pesanan dengan status ${getStatusLabel(tabActive)}`}
                        />
                    </div>
                ) : (
                    <Collapse
                        items={collapseItems}
                        accordion
                        ghost
                        className="pos-order-collapse"
                        expandIconPlacement="end"
                        expandIcon={({ isActive }) => (
                            <img
                                src={isActive ? up : down}
                                alt="toggle"
                                style={{
                                    width: "22px",
                                    height: "22px",
                                    objectFit: "contain",
                                    transition: "transform 0.2s",
                                }}
                            />
                        )}
                    />
                )}
            </div>
        </div>
    );
}

export default OrderList;
