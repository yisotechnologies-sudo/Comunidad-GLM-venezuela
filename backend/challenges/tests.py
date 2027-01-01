from django.test import TestCase
import pytest
from django.db import IntegrityError
from django.contrib.auth import get_user_model

from challenges.models import Challenge, ChallengeSubmission, ChallengeVote
from projects.models import Project

User = get_user_model()


def _make_user(username="alice", github_id=1):
    return User.objects.create_user(username=username, github_id=github_id)


def _make_project(user, slug="p1"):
    return Project.objects.create(
        user=user,
        slug=slug,
        title="Test Project",
        description="Una descripción válida de al menos diez caracteres.",
        repo_url="https://github.com/example/repo",
        ai_model="gpt-4o",
    )


def _make_challenge(title="Reto de prueba"):
    return Challenge.objects.create(title=title)


@pytest.mark.django_db
def test_challenge_submission_unique():
    u = _make_user("alice", 1)
    p = _make_project(u)
    c = _make_challenge()

    ChallengeSubmission.objects.create(challenge=c, project=p, user=u)

    with pytest.raises(IntegrityError):
        ChallengeSubmission.objects.create(challenge=c, project=p, user=u)


@pytest.mark.django_db
def test_challenge_vote_unique_per_user_per_challenge():
    u = _make_user("alice", 1)
    voter = _make_user("bob", 2)
    p = _make_project(u)
    c = _make_challenge()

    ChallengeVote.objects.create(challenge=c, project=p, user=voter)

    with pytest.raises(IntegrityError):
        ChallengeVote.objects.create(challenge=c, project=p, user=voter)


@pytest.mark.django_db
def test_reverse_accessors():
    u = _make_user("alice", 1)
    c = _make_challenge()
    p = _make_project(u)

    ChallengeSubmission.objects.create(challenge=c, project=p, user=u)

    assert c.submissions.count() == 1
    assert p.challenge_submissions.count() == 1
    assert u.challenge_submissions.count() == 1