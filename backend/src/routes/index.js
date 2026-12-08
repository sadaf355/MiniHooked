import { Router } from "express";
import authRouter from "./auth.routes.js";
import productsRouter from "./product.routes.js";
import categoriesRouter from "./category.routes.js";
import ordersRouter from "./order.routes.js";
import customRequestsRouter from "./customRequest.routes.js";
import customOrderUploadRouter from "./customOrderUpload.routes.js";
import reviewsRouter from "./review.routes.js";
import returnsRouter from "./return.routes.js";
import notificationsRouter from "./notification.routes.js";
import cartRouter from "./cart.routes.js";
import wishlistRouter from "./wishlist.routes.js";
import analyticsRouter from "./analytics.routes.js";
import uploadRouter from "./upload.routes.js";
import addressRouter from "./address.routes.js";
import settingsRouter from "./settings.routes.js";
import contactMessageRouter from "./contactMessage.routes.js";
import userRouter from "./user.routes.js";

const apiRouter = Router();

// Versioned APIs mounting point
apiRouter.use("/auth", authRouter);
apiRouter.use("/products", productsRouter);
apiRouter.use("/categories", categoriesRouter);
apiRouter.use("/orders", ordersRouter);
apiRouter.use("/custom-requests", customRequestsRouter);
apiRouter.use("/custom-orders", customOrderUploadRouter);
apiRouter.use("/reviews", reviewsRouter);
apiRouter.use("/returns", returnsRouter);
apiRouter.use("/notifications", notificationsRouter);
apiRouter.use("/cart", cartRouter);
apiRouter.use("/wishlist", wishlistRouter);
apiRouter.use("/analytics", analyticsRouter);
apiRouter.use("/uploads", uploadRouter);
apiRouter.use("/addresses", addressRouter);
apiRouter.use("/settings", settingsRouter);
apiRouter.use("/contact-messages", contactMessageRouter);
apiRouter.use("/users", userRouter);

apiRouter.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Boutique server loom is spinning normally.",
    timestamp: new Date().toISOString(),
  });
});

export default apiRouter;
