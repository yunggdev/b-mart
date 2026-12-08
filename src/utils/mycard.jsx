import { Card } from "antd";
import { useTranslation } from "react-i18next";
import { useRef } from "react";
import imgCat1 from "../assets/img/category1.png";
import { postCart } from "./api";
import { isUserLoggedIn } from "../utils/auth";

import { useNavigate } from "react-router-dom";

const MyCard = ({
    item,
    cartRef,
    imageRefs,
    animateToCart,
    detail,
    onAddToCart
}) => {
    const navigate = useNavigate()
    const { t } = useTranslation();
    const localImgRef = useRef(null);

    const handleAddCart = async (e) => {
        const loggedIn = await isUserLoggedIn();
        if (!loggedIn) {
            navigate("/login/");
            return;
        } else {

            if (e) {
                e.preventDefault();
                e.stopPropagation();
            }

            const imgEl = localImgRef.current || (imageRefs?.current && imageRefs.current[item.id]);

            if (onAddToCart) {
                onAddToCart(item, imgEl);
                return;
            }

            // Fallback jika MyCard digunakan tanpa prop onAddToCart
            const cartEl = cartRef?.current;
            if (animateToCart && imgEl && cartEl) {
                animateToCart({
                    imageElement: imgEl,
                    cartElement: cartEl,
                    onComplete: () => {
                        postCart({
                            product_id: item.id,
                            quantity: 1
                        }).catch((error) => console.error("Gagal menambahkan ke keranjang:", error));
                    }
                });
            } else {
                postCart({
                    product_id: item.id,
                    quantity: 1
                }).catch((error) => console.error("Gagal menambahkan ke keranjang:", error));
            }
        }

    };

    return (
        <Card
            hoverable
            style={{ flexShrink: 0 }}
            className="product-card"
            cover={
                <img
                    className="product-card-img"
                    draggable={false}
                    alt={item.name}
                    src={imgCat1}
                    ref={(el) => {
                        localImgRef.current = el;
                        if (imageRefs?.current && item?.id) {
                            imageRefs.current[item.id] = el;
                        }
                    }}
                />
            }
            onClick={(e) => {
                // Cegah navigasi ke detail jika yang diklik adalah tombol Add Cart
                if (e.target.closest(".btn-add-cart")) {
                    return;
                }
                detail?.(item.id);
            }}
        >
            <div className="card-body">
                <div className="product-title">
                    <span>{item.name}</span>
                </div>

                <div className="price">
                    Rp {item.price?.toLocaleString("id-ID")}
                </div>

                <button
                    type="button"
                    className="btn-add-cart"
                    onClick={(e) => {
                        e.preventDefault();
                        e.stopPropagation();
                        handleAddCart(e);
                    }}
                >{t("common.addCart")}</button>
            </div>
        </Card>
    );
};

export default MyCard;