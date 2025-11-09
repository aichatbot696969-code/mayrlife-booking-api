from flask import Flask, request, jsonify
import requests

app = Flask(__name__)

MAYRLIFE_BASE = "https://booking.mayrlife.com/websLINE-ABM/Homepage/Booking"

@app.route("/generate_link", methods=["GET"])
def generate_link():
    # Collect parameters
    program = request.args.get("program")
    room = request.args.get("room")
    checkin = request.args.get("checkin")
    checkout = request.args.get("checkout")
    adults = request.args.get("adults", 1)  # dynamic, defaults to 1 if not set

    # Validate
    if not all([program, room, checkin, checkout]):
        return jsonify({
            "error": "Fehlende Parameter. Erforderlich: program, room, checkin, checkout"
        }), 400

    try:
        # Create session
        session = requests.Session()

        # Always open the German booking page
        index_url = f"{MAYRLIFE_BASE}/Index/de?Anreise={checkin}&Abreise={checkout}&Erwachsene={adults}"
        session.get(index_url, timeout=10)

        # Select the room
        room_payload = {
            "RoomCategoryId": int(room),
            "Count": 1
        }
        session.post(f"{MAYRLIFE_BASE}/AjaxSetRequestRoom", json=room_payload)

        # Select the medical program
        program_payload = {
            "RequestAdditionalServiceLevelId": int(program),
            "Count": 1,
            "RequestRoomId": 1310068  # placeholder handled by backend
        }
        session.post(f"{MAYRLIFE_BASE}/AjaxSetRequestMandatoryAdditionalServiceValues", json=program_payload)

        # Return final URL (in German)
        booking_url = f"{MAYRLIFE_BASE}/ViewRequestModeSelect?lang=de"

        return jsonify({
            "booking_url": booking_url,
            "message": "Ihre Buchung ist vorbereitet. Klicken Sie auf den untenstehenden Link, um fortzufahren.",
            "sprache": "de",
            "erwachsene": adults
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=10000)
