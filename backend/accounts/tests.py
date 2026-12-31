from django.test import TestCase
import pytest
from django.db import IntegrityError
# Create your tests here.

from accounts.models import User


@pytest.mark.django_db
def test_github_id_unique():
    User.objects.create_user(username="alice", github_id=1)
    with pytest.raises(IntegrityError):
        User.objects.create_user(username="bob", github_id=1)