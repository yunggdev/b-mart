
import React, { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate, useLocation } from "react-router-dom";
import { Radio, notification, ConfigProvider } from "antd";

import {
    BankOutlined,
    QrcodeOutlined,
    WalletOutlined,
    CreditCardOutlined,
    DownOutlined,
    UpOutlined,
    ShoppingOutlined,
} from "@ant-design/icons";

import dayjs from "dayjs";
import Arrow from "../assets/arrow.png";

import {
    postOrder,
    postOrderDetail,
    deleteCart,
    getCurrentUser
} from "../utils/api";

import "../style/payment.css";

const PaymentPage = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const location = useLocation();

    // ==========================================
    // PAYMENT METHODS
    // ==========================================

    const paymentMethods = [
        {
            id: 1,
            name: "BCA Virtual Account",
            icon: BankOutlined,
        },
        {
            id: 2,
            name: "QRIS",
            icon: QrcodeOutlined,
        },
        {
            id: 3,
            name: "Aladin",
            icon: WalletOutlined,
        },
        {
            id: 4,
            name: "DANA",
            icon: WalletOutlined,
        },
        {
            id: 5,
            name: "GoPay / GoPay Later",
            icon: WalletOutlined,
        },
        {
            id: 6,
            name: "OVO",
            icon: WalletOutlined,
        },
        {
            id: 7,
            name: "ShopeePay / SPayLater",
            icon: WalletOutlined,
        },
        {
            id: 8,
            name: "VIRGO",
            icon: WalletOutlined,
        },
        {
            id: 9,
            name: "Indodana PayLater",
            icon: WalletOutlined,
        },
        {
            id: 10,
            name: "blu by BCA Digital",
            icon: WalletOutlined,
        },
        {
            id: 11,
            name: "Mandiri Virtual Account",
            icon: BankOutlined,
        },
        {
            id: 12,
            name: "Transfer Bank Lainnya",
            icon: BankOutlined,
        },
        {
            id: 13,
            name: "Credit Card / Debit Online",
            icon: CreditCardOutlined,
        },
    ];

    // ==========================================
    // STATES
    // ==========================================

    const [selectedPayment, setSelectedPayment] = useState("");

    const [showOrderDetails, setShowOrderDetails] = useState(false);

    const [showAllPaymentMethods, setShowAllPaymentMethods] = useState(false);

    const [isProcessing, setIsProcessing] = useState(false);

    const cart = location.state?.cart || [];

    const [dataCart, setDataCart] = useState([]);

    const [total, setTotal] = useState({
        subtotal: 0,
        discount: 0,
        voucher: 0,
        total: 0,
    });

    const [invoice, setInvoice] = useState("");

    // ==========================================
    // INITIALIZATION
    // ==========================================

    useEffect(() => {
        createInvoice();
        getTotal();
        setDataCart(cart);
    }, []);

    function back() {
        navigate("/cart/");
    }

    // ==========================================
    // INVOICE
    // ==========================================

    const createInvoice = (date = new Date()) => {
        const datePart = dayjs(date).format("DDMMYYYY");

        const randomPart = Math.random()
            .toString(36)
            .toUpperCase()
            .replace(/[^A-Z0-9]/g, "")
            .slice(2, 6);

        setInvoice(`INVO-${datePart}-${randomPart}`);
    };

    // ==========================================
    // CALCULATE TOTAL
    // ==========================================

    const getTotal = () => {
        const subtotal = cart.reduce(
            (total, item) =>
                total + item.product.price * item.quantity,
            0
        );

        let discount = 0;
        const voucher = 0;

        if (subtotal >= 200000) {
            discount = 20000;
        } else if (subtotal >= 100000) {
            discount = 10000;
        }

        const grandTotal = subtotal - discount - voucher;

        setTotal({
            subtotal,
            discount,
            voucher,
            total: grandTotal,
        });
    };

    // ==========================================
    // FORMAT CURRENCY
    // ==========================================

    const formatCurrency = (value) => {
        return Number(value || 0).toLocaleString("id-ID");
    };

    // ==========================================
    // PAYMENT HANDLER
    // ==========================================

    const handlePayment = async () => {
        setIsProcessing(true);

        try {
            let currentUserId = localStorage.getItem("user_id");

            if (!currentUserId) {
                const userObj = await getCurrentUser();

                if (userObj?.id) {
                    currentUserId = userObj.id;
                }
            }

            const orderPayload = {
                invoice: invoice,
                total: total.total,
                order_type: "online",
                status: "On Process",
                customer_id: currentUserId
                    ? Number(currentUserId)
                    : null,
                customer: currentUserId
                    ? Number(currentUserId)
                    : null,
                discount: total.discount,
                voucher: total.voucher,
            };

            const response = await postOrder(orderPayload);

            const orderId = response?.data?.id;

            // Save order details
            if (
                orderId &&
                Array.isArray(dataCart) &&
                dataCart.length > 0
            ) {
                for (const item of dataCart) {
                    const productId = item.product?.id || item.id;

                    if (productId) {
                        try {
                            await postOrderDetail({
                                order: orderId,
                                product_detail: productId,
                                quantity: item.quantity,
                                user: null,
                                price:
                                    (item.product?.price || 0) *
                                    item.quantity,
                            });
                        } catch (err) {
                            console.error(
                                "Gagal simpan detail order:",
                                err
                            );
                        }
                    }
                }
            }

            // Delete purchased cart items
            for (const item of dataCart) {
                if (item.id) {
                    try {
                        await deleteCart(item.id);
                    } catch (err) {
                        console.error(
                            "Gagal hapus cart item:",
                            err
                        );
                    }
                }
            }

            // Local storage synchronization
            const newOnlineOrder = {
                id: orderId || Date.now(),
                invoice: invoice,
                tanggal: dayjs().format("YYYY-MM-DD"),
                jam: dayjs().format("HH:mm:ss"),
                total: total.total,
                order_type: "online",
                status: "On Process",
                items: dataCart.map((item) => ({
                    id: item.product?.id || item.id,
                    nama: item.product?.name || item.name,
                    price: item.product?.price || 0,
                    quantity: item.quantity,
                })),
            };

            const currentOrders = JSON.parse(
                localStorage.getItem("online_orders") || "[]"
            );

            const updatedOrders = [
                newOnlineOrder,
                ...currentOrders.filter(
                    (o) => o.invoice !== invoice
                ),
            ];

            localStorage.setItem(
                "online_orders",
                JSON.stringify(updatedOrders)
            );

            window.dispatchEvent(
                new Event("online_orders_updated")
            );

            notification.success({
                title: t("payment.successTitle"),
                description: t("payment.successDesc"),
                placement: "top",
                duration: 3,
                onClose: () => {
                    const isDesktop = window.innerWidth >= 768;

                    if (isDesktop) {
                        navigate("/profile", {
                            state: { activeTab: "Order" },
                        });
                    } else {
                        navigate("/order");
                    }
                },
            });

        } catch (error) {
            console.error(
                "Gagal menyimpan order online:",
                error
            );

            notification.error({
                title: "Gagal Memproses Pembayaran",
                description:
                    "Terjadi kesalahan saat memproses pesanan ke server.",
                placement: "top",
            });

        } finally {
            setIsProcessing(false);
        }
    };

    // ==========================================
    // PAYMENT METHOD DISPLAY
    // ==========================================

    const displayedPaymentMethods = paymentMethods;

    // ==========================================
    // RENDER
    // ==========================================

    return (
        <div className="payment-page">

            {/* HEADER */}
            <header className="payment-header">
                <img
                    className="icon"
                    src={Arrow}
                    alt="Back"
                    onClick={back}
                />

                <div>{t("payment.title")}</div>
            </header>

            <div className="payment-body">

                {/* ==================================
                    ORDER SUMMARY
                ================================== */}

                <section className="summary">

                    <div className="summary-card">

                        {/* SUMMARY HEADER */}

                        <div className="summary-heading">
                            <div className="summary-title">
                                <ShoppingOutlined />
                                <h3>Order Summary</h3>
                            </div>

                            <span className="summary-item-count">
                                {dataCart.length} Items
                            </span>
                        </div>

                        {/* INVOICE + VIEW DETAILS */}

                        <div className="summary-invoice">
                            <span>
                                {t("payment.invoice")} : {invoice}
                            </span>

                            <button
                                type="button"
                                className="details-toggle"
                                onClick={() =>
                                    setShowOrderDetails(!showOrderDetails)
                                }
                                aria-expanded={showOrderDetails}
                            >
                                {showOrderDetails
                                    ? "Hide Details"
                                    : "View Details"}

                                {showOrderDetails
                                    ? <UpOutlined />
                                    : <DownOutlined />}
                            </button>
                        </div>

                        {/* EXPANDABLE ORDER DETAILS */}

                        <div className={`order-details ${showOrderDetails ? "expanded" : ""}`}>

                            <h4>Products</h4>

                            <div className="summary-items">
                                {dataCart.map((item) => (
                                    <div
                                        className="summary-item"
                                        key={item.id}
                                    >
                                        <div className="summary-product-name">
                                            {item.product?.name || item.name}
                                        </div>

                                        <span className="summary-quantity">
                                            {item.quantity}x
                                        </span>

                                        <span className="summary-price">
                                            Rp. {formatCurrency(
                                                item.product?.price || 0
                                            )}
                                        </span>

                                        <span className="summary-subtotal">
                                            Rp. {formatCurrency(
                                                (item.product?.price || 0) *
                                                item.quantity
                                            )}
                                        </span>
                                    </div>
                                ))}
                            </div>

                        </div>


                        {/* SUMMARY PRICE */}

                        <div className="summary-prices">
                            <div className="summary-row">
                                <span>{t("payment.payingWith")}</span>
                                <span>{selectedPayment || "-"}</span>
                            </div>

                            <div className="summary-row">
                                <span>{t("payment.subtotal")}</span>
                                <span>
                                    {formatCurrency(total.subtotal)}
                                </span>
                            </div>

                            <div className="summary-row discount">
                                <span>{t("payment.discount")}</span>
                                <span>
                                    -{formatCurrency(total.discount)}
                                </span>
                            </div>

                            <div className="summary-row">
                                <span>{t("payment.voucher")}</span>
                                <span>
                                    {formatCurrency(total.voucher)}
                                </span>
                            </div>

                            <div className="summary-row">
                                <span>{t("payment.serviceFee")}</span>
                                <span>0</span>
                            </div>

                        </div>

                    </div>

                    {/* ==================================
                        PAYMENT FOOTER
                    ================================== */}

                    <div className="summary-footer">

                        <div className="total-payment">
                            <h4>{t("payment.totalPayment")}</h4>

                            <span>
                                Rp {formatCurrency(total.total)}
                            </span>
                        </div>

                        <button
                            className="pay-button"
                            disabled={
                                !selectedPayment || isProcessing
                            }
                            onClick={handlePayment}
                        >
                            {isProcessing
                                ? "PROCESSING..."
                                : t("payment.payButton")}
                        </button>

                    </div>

                </section>

                {/* ==================================
                    PAYMENT METHODS
                ================================== */}

                <section className="payment-methods">

                    <div className="payment-methods-heading">
                        <h3>Select Payment Method</h3>
                        <span>Choose your preferred payment method</span>
                    </div>

                    <ConfigProvider
                        theme={{
                            components: {
                                Radio: {
                                    colorPrimary: "#2E7D32",
                                    colorPrimaryHover: "#2E7D32",
                                },
                            },
                        }}
                    >

                        <Radio.Group
                            value={selectedPayment}
                            onChange={(e) =>
                                setSelectedPayment(e.target.value)
                            }
                            className="payment-radio-group"
                        >

                            {displayedPaymentMethods.map((method, index) => {
                                const PaymentIcon = method.icon;

                                return (
                                    <div
                                        key={method.id}
                                        className={`payment-item ${index >= 5 ? "payment-item-extra" : ""
                                            } ${showAllPaymentMethods && index >= 5
                                                ? "visible"
                                                : ""
                                            } ${selectedPayment === method.name
                                                ? "selected"
                                                : ""
                                            }`}
                                        onClick={() => setSelectedPayment(method.name)}
                                    >

                                        <div className="payment-left">

                                            <div className="payment-icon">
                                                <PaymentIcon />
                                            </div>

                                            <div className="payment-info">
                                                <div className="payment-name">
                                                    {method.name}
                                                </div>
                                            </div>

                                        </div>

                                        <Radio
                                            value={method.name}
                                            className="payment-radio"
                                        />

                                    </div>
                                );
                            })}

                        </Radio.Group>

                    </ConfigProvider>

                    {/* VIEW ALL PAYMENT METHODS */}

                    {paymentMethods.length > 5 && (
                        <button
                            type="button"
                            className="payment-expand-button"
                            onClick={() =>
                                setShowAllPaymentMethods(
                                    !showAllPaymentMethods
                                )
                            }
                            aria-expanded={showAllPaymentMethods}
                        >
                            {showAllPaymentMethods
                                ? "Show Less"
                                : `View All Payment Methods (${paymentMethods.length - 5})`}

                            {showAllPaymentMethods
                                ? <UpOutlined />
                                : <DownOutlined />}
                        </button>
                    )}

                </section>

            </div>

        </div>
    );
};

export default PaymentPage;
