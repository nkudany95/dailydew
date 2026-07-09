from django.db.models import ProtectedError
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter
from django.contrib.auth import authenticate
from rest_framework import viewsets, generics, status, parsers
from rest_framework.authtoken.models import Token
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny

from .models import Category, SubCategory, Product, ProductImage, SiteSettings
from .permissions import IsStaffUser
from .admin_serializers import (
    AdminCategorySerializer,
    AdminSubCategorySerializer,
    AdminProductSerializer,
    AdminProductImageSerializer,
    AdminSiteSettingsSerializer,
    AdminUserSerializer,
)


class AdminLoginView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        username = request.data.get("username", "").strip()
        password = request.data.get("password", "")
        user = authenticate(request, username=username, password=password)
        if user is None or not user.is_staff:
            return Response(
                {"detail": "Incorrect username or password."},
                status=status.HTTP_401_UNAUTHORIZED,
            )
        token, _ = Token.objects.get_or_create(user=user)
        return Response({"token": token.key, "user": AdminUserSerializer(user).data})


class AdminMeView(APIView):
    permission_classes = [IsStaffUser]

    def get(self, request):
        return Response(AdminUserSerializer(request.user).data)


class AdminDashboardView(APIView):
    permission_classes = [IsStaffUser]

    def get(self, request):
        products = Product.objects.all()
        return Response({
            "total_products": products.count(),
            "active_products": products.filter(is_active=True).count(),
            "out_of_stock": products.filter(stock=0).count(),
            "low_stock": products.filter(stock__gt=0, stock__lte=5).count(),
            "total_categories": Category.objects.count(),
            "total_subcategories": SubCategory.objects.count(),
            "featured_products": products.filter(is_featured=True).count(),
        })


class AdminCategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all().prefetch_related("subcategories").order_by("order", "name")
    serializer_class = AdminCategorySerializer
    permission_classes = [IsStaffUser]
    parser_classes = [parsers.MultiPartParser, parsers.FormParser, parsers.JSONParser]

    def destroy(self, request, *args, **kwargs):
        try:
            return super().destroy(request, *args, **kwargs)
        except ProtectedError:
            return Response(
                {"detail": "This category still has products in it. Please move or delete those products first, then try again."},
                status=status.HTTP_400_BAD_REQUEST,
            )


class AdminSubCategoryViewSet(viewsets.ModelViewSet):
    queryset = SubCategory.objects.all().order_by("order", "name")
    serializer_class = AdminSubCategorySerializer
    permission_classes = [IsStaffUser]
    parser_classes = [parsers.MultiPartParser, parsers.FormParser, parsers.JSONParser]


class AdminProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.all().select_related("category", "subcategory").order_by("-created_at")
    serializer_class = AdminProductSerializer
    permission_classes = [IsStaffUser]
    parser_classes = [parsers.MultiPartParser, parsers.FormParser, parsers.JSONParser]
    filter_backends = [DjangoFilterBackend, SearchFilter]
    filterset_fields = ["category", "subcategory", "is_active", "is_featured"]
    search_fields = ["name", "description"]


class AdminProductImageViewSet(viewsets.ModelViewSet):
    queryset = ProductImage.objects.all().order_by("order")
    serializer_class = AdminProductImageSerializer
    permission_classes = [IsStaffUser]
    parser_classes = [parsers.MultiPartParser, parsers.FormParser, parsers.JSONParser]
    filterset_fields = ["product"]


class AdminSiteSettingsView(generics.RetrieveUpdateAPIView):
    serializer_class = AdminSiteSettingsSerializer
    permission_classes = [IsStaffUser]
    parser_classes = [parsers.MultiPartParser, parsers.FormParser, parsers.JSONParser]

    def get_object(self):
        return SiteSettings.load()
