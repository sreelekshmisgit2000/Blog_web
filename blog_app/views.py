from rest_framework import viewsets, permissions, generics, filters
from .models import Post, Comment, Like
from .serializers import PostSerializer, CommentSerializer, RegisterSerializer
from .permissions import IsOwnerOrReadOnly
from rest_framework.decorators import action
from rest_framework.response import Response
from django.contrib.auth.models import User

# Try to import Tag from taggit
try:
    from taggit.models import Tag
    HAS_TAGGIT = True
except ImportError:
    HAS_TAGGIT = False
    Tag = None

# Try to import DjangoFilterBackend, use fallback if not available
try:
    from django_filters.rest_framework import DjangoFilterBackend
    HAS_DJANGO_FILTER = True
except ImportError:
    HAS_DJANGO_FILTER = False
    # Create a dummy class for when django-filter is not installed
    class DjangoFilterBackend:
        pass

# Posts
class PostViewSet(viewsets.ModelViewSet):
    queryset = Post.objects.filter(is_deleted=False)
    serializer_class = PostSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsOwnerOrReadOnly]
    search_fields = ['title', 'content']
    ordering_fields = ['created_at', 'updated_at', 'title']
    ordering = ['-created_at']  # Default ordering
    
    # Set filter_backends conditionally at class level
    if HAS_DJANGO_FILTER:
        filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
        filterset_fields = ['tags__name', 'author__username', 'is_published']
    else:
        filter_backends = [filters.SearchFilter, filters.OrderingFilter]

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)

    def perform_destroy(self, instance):
        # Soft delete - mark as deleted instead of actually deleting
        instance.is_deleted = True
        instance.save(update_fields=['is_deleted'])

    @action(detail=True, methods=['POST'], permission_classes=[permissions.IsAuthenticated])
    def like(self, request, pk=None):
        post = self.get_object()
        like_obj, created = Like.objects.get_or_create(user=request.user, post=post)
        if not created:
            like_obj.delete()
            return Response({"status": "unliked"})
        return Response({"status": "liked"})

# Comments
class CommentViewSet(viewsets.ModelViewSet):
    queryset = Comment.objects.all()
    serializer_class = CommentSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsOwnerOrReadOnly]

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

# User Registration
class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

# Filter Options
class FilterOptionsView(generics.GenericAPIView):
    permission_classes = [permissions.AllowAny]
    
    def get(self, request):
        """Get available authors and tags for filtering"""
        # Get authors who have posts (not deleted)
        authors = User.objects.filter(
            post__is_deleted=False
        ).distinct().values_list('username', flat=True)
        
        # Get all unique tags from posts using taggit
        if HAS_TAGGIT and Tag:
            # More efficient: get tags directly through the relationship
            from django.contrib.contenttypes.models import ContentType
            try:
                # Try using TaggedItem if available
                from taggit.models import TaggedItem
                content_type = ContentType.objects.get_for_model(Post)
                post_ids = Post.objects.filter(is_deleted=False).values_list('id', flat=True)
                tag_ids = TaggedItem.objects.filter(
                    content_type=content_type,
                    object_id__in=post_ids
                ).values_list('tag_id', flat=True).distinct()
                tags = Tag.objects.filter(id__in=tag_ids).values_list('name', flat=True)
            except ImportError:
                # Fallback: iterate through posts (less efficient but works)
                posts = Post.objects.filter(is_deleted=False)
                all_tags = set()
                for post in posts:
                    if hasattr(post, 'tags') and post.tags:
                        post_tags = post.tags.all()
                        for tag in post_tags:
                            all_tags.add(tag.name)
                tags = list(all_tags)
        else:
            # No taggit available, return empty list
            tags = []
        
        return Response({
            'authors': sorted(list(authors)),
            'tags': sorted(list(tags))
        })
