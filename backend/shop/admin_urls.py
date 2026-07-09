from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .admin_views import (
    AdminLoginView,
    AdminMeView,
    AdminDashboardView,
    AdminCategoryViewSet,
    AdminSubCategoryViewSet,
    AdminProductViewSet,
    AdminProductImageViewSet,
    AdminSiteSettingsView,
)

router = DefaultRouter()
router.register("categories", AdminCategoryViewSet, basename="admin-category")
router.register("subcategories", AdminSubCategoryViewSet, basename="admin-subcategory")
router.register("products", AdminProductViewSet, basename="admin-product")
router.register("product-images", AdminProductImageViewSet, basename="admin-product-image")

urlpatterns = [
    path("login/", AdminLoginView.as_view(), name="admin-login"),
    path("me/", AdminMeView.as_view(), name="admin-me"),
    path("dashboard/", AdminDashboardView.as_view(), name="admin-dashboard"),
    path("settings/", AdminSiteSettingsView.as_view(), name="admin-settings"),
    path("", include(router.urls)),
]
