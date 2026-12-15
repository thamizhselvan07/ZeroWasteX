import os
import unittest
from datetime import datetime, timedelta, timezone
from uuid import uuid4

os.environ["USE_MEMORY_STORAGE"] = "true"
from app import create_app


class RescueTest(unittest.TestCase):
    def setUp(self):
        self.client = create_app().test_client()
        self.owner = self.account("donor")
        self.helper = self.account("volunteer")
        self.food = dict(name="Rice", quantity="10 packs", type="veg",
                         location=dict(lat=13, lng=80, address="Example hall"),
                         expiry_time=(datetime.now(timezone.utc)+timedelta(hours=1)).isoformat())

    def account(self, role):
        record = dict(name=role, role=role, email=f"{uuid4()}@example.invalid", password=str(uuid4()))
        self.assertEqual(self.client.post("/signup", json=record).status_code, 201)
        response = self.client.post("/login", json=record)
        self.assertEqual(response.status_code, 200)
        return {"Authorization":"Bearer "+response.json["token"]}

    def post(self, **changes):
        return self.client.post("/add-food", json={**self.food, **changes}, headers=self.owner)

    def test_privacy(self):
        self.assertEqual(self.client.get("/foods/all").status_code, 401)
        draft = self.post(status="draft").json["food"]
        others = self.client.get("/foods/all",headers=self.helper).json["foods"]
        self.assertNotIn(draft["id"], [f["id"] for f in others])
        self.assertTrue(all("email" not in (f.get("donor") or {}) for f in others))

    def test_validation(self):
        self.assertEqual(self.post(expiry_time="2020-01-01T00:00:00Z").status_code,400)
        self.assertEqual(self.post(location=dict(lat=100,lng=80)).status_code,400)

    def test_handoff(self):
        item = self.post().json["food"]["id"]
        url = "/api/foods/"+item+"/request"
        self.assertEqual(self.client.patch(url,headers=self.owner).status_code,409)
        self.assertEqual(self.client.patch(url,headers=self.helper).status_code,200)
        self.assertEqual(self.client.patch(url,headers=self.helper).status_code,409)
        for headers,code in ((self.owner,403),(self.helper,200),(self.helper,409)):
            self.assertEqual(self.client.post("/mark-picked",json={"id":item},headers=headers).status_code,code)
