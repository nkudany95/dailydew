from rest_framework import viewsets, generics
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter
from django.http import FileResponse
from django.views import View
from django.conf import settings
from pathlib import Path
import mimetypes
from .models import Category, Product, SiteSettings
from .serializers import (
    CategorySerializer,
    ProductListSerializer,
    ProductDetailSerializer,
    SiteSettingsSerializer,
)


class CategoryViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Category.objects.filter(is_active=True).prefetch_related("subcategories")
    serializer_class = CategorySerializer
    lookup_field = "slug"


class ProductViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Product.objects.filter(is_active=True).select_related("category", "subcategory")
    lookup_field = "slug"
    filter_backends = [DjangoFilterBackend, SearchFilter]
    filterset_fields = ["category__slug", "subcategory__slug", "is_featured", "origin"]
    search_fields = ["name", "description", "short_description"]

    def get_serializer_class(self):
        if self.action == "retrieve":
            return ProductDetailSerializer
        return ProductListSerializer


class SiteSettingsView(generics.RetrieveAPIView):
    serializer_class = SiteSettingsSerializer

    def get_object(self):
        return SiteSettings.load()


class MediaServeView(View):
    """Serve media files with proper content type detection."""
    
    def get(self, request, path):
        file_path = Path(settings.MEDIA_ROOT) / path
        
        # Security check: prevent directory traversal
        try:
            file_path = file_path.resolve()
            if not str(file_path).startswith(str(Path(settings.MEDIA_ROOT).resolve())):
                return FileResponse(status=403)
        except (ValueError, RuntimeError):
            return FileResponse(status=403)
        
        # Check if file exists
        if not file_path.exists() or not file_path.is_file():
            return FileResponse(status=404)
        
        # Determine content type
        content_type, _ = mimetypes.guess_type(str(file_path))
        if content_type is None:
            content_type = 'application/octet-stream'
        
        # Serve the file
        response = FileResponse(open(file_path, 'rb'), content_type=content_type)
        response['Content-Disposition'] = f'inline; filename="{file_path.name}"'
        return response
