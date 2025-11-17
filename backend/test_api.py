import asyncio
import httpx
import secrets


BASE_URL = "http://localhost:8000"


def generate_player_id() -> str:
    return secrets.token_urlsafe(12)


async def test_game_flow():
    player1_id = generate_player_id()
    player2_id = generate_player_id()
    
    headers_player1 = {"X-Player-ID": player1_id}
    headers_player2 = {"X-Player-ID": player2_id}
    
    async with httpx.AsyncClient() as client:
        print("1. Creating game...")
        response = await client.post(
            f"{BASE_URL}/api/v1/games",
            json={"secret_code": [1, 2, 3, 4]},
            headers=headers_player1
        )
        print(f"Response: {response.json()}")
        game_id = response.json()["game_id"]
        
        print(f"\n2. Joining game {game_id} as guesser...")
        response = await client.post(
            f"{BASE_URL}/api/v1/games/{game_id}/join",
            json={"role": "guesser"},
            headers=headers_player2
        )
        print(f"Response: {response.json()}")
        
        print(f"\n3. Making guesses...")
        guesses = [
            [1, 2, 3, 5],
            [1, 2, 4, 3],
            [1, 2, 3, 4]
        ]
        
        for guess in guesses:
            response = await client.post(
                f"{BASE_URL}/api/v1/games/{game_id}/guess",
                json={"guess": guess},
                headers=headers_player2
            )
            result = response.json()
            print(f"Guess {guess}: {result['result']} - Correct: {result['is_correct']}")
            
            if result["status"] == "completed":
                print(f"\n✅ Game completed!")
                break
        
        print(f"\n4. Getting game status...")
        response = await client.get(
            f"{BASE_URL}/api/v1/games/{game_id}",
            headers=headers_player1
        )
        if response.status_code == 404:
            print("Game moved to history (expected after completion)")
        else:
            print(f"Response: {response.json()}")
        
        print(f"\n5. Getting game history...")
        response = await client.get(
            f"{BASE_URL}/api/v1/games/history/list?limit=5",
            headers=headers_player1
        )
        history = response.json()
        print(f"Total completed games: {len(history)}")
        if history:
            print(f"Latest game: {history[0]['id']}")


if __name__ == "__main__":
    print("Testing Badger Cards Test App API\n" + "="*50)
    asyncio.run(test_game_flow())

