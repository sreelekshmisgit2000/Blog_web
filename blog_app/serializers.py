from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Post, Comment, Like


try:
    from taggit.serializers import TagListSerializerField, TaggitSerializer
    HAS_TAGGIT = True
except ImportError:
    HAS_TAGGIT = False
  
    class TagListSerializerField(serializers.Field):
        def to_representation(self, value):
            return list(value) if value else []
        
        def to_internal_value(self, data):
            return data if isinstance(data, list) else []
    
    class TaggitSerializer(serializers.ModelSerializer):
        pass

# --------------------------
# Comment Serializer
# --------------------------
class CommentSerializer(serializers.ModelSerializer):
    replies = serializers.SerializerMethodField()
    user = serializers.StringRelatedField(read_only=True)  
    created_at = serializers.DateTimeField(read_only=True)

    class Meta:
        model = Comment
        fields = '__all__'

    def get_replies(self, obj):
        if obj.replies.exists():
            return CommentSerializer(obj.replies.all(), many=True).data
        return []


    def validate_content(self, value):
        if len(value.strip()) == 0:
            raise serializers.ValidationError("Comment cannot be empty")
        return value

# --------------------------
# Post Serializer
# --------------------------
class PostSerializer(TaggitSerializer, serializers.ModelSerializer):
    author = serializers.StringRelatedField(read_only=True)
    comments = CommentSerializer(many=True, read_only=True)
    likes_count = serializers.SerializerMethodField()
    
    # Only add tags field if taggit is available
    if HAS_TAGGIT:
        tags = TagListSerializerField()

    class Meta:
        model = Post
        fields = '__all__'  # includes created_at and updated_at automatically

    def get_likes_count(self, obj):
        return obj.likes.count()

    # Validations
    def validate_title(self, value):
        if len(value.strip()) == 0:
            raise serializers.ValidationError("Title cannot be empty")
        return value

    def validate_content(self, value):
        if len(value.strip()) == 0:
            raise serializers.ValidationError("Content cannot be empty")
        return value
    
    def create(self, validated_data):
        # If taggit is not available, remove tags to avoid errors
        if not HAS_TAGGIT:
            validated_data.pop('tags', None)
        
        # If taggit is available, TaggitSerializer will handle tags automatically
        # Just call super().create() which will use TaggitSerializer's create method
        return super().create(validated_data)
    
    def update(self, instance, validated_data):
     
        if not HAS_TAGGIT:
            validated_data.pop('tags', None)
        
    
        return super().update(instance, validated_data)

# --------------------------
# User Registration Serializer
# --------------------------
class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ('username', 'email', 'password')

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data['email'],
            password=validated_data['password']
        )
        return user
