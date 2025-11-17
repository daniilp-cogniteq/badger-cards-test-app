def check_guess(guess: list[int], secret_code: list[int]) -> dict[str, int]:
    guess_copy = guess.copy()
    secret_code_copy = secret_code.copy()
    
    well_placed = 0
    misplaced = 0
    
    for i in range(len(secret_code_copy)):
        if secret_code_copy[i] == guess_copy[i]:
            well_placed += 1
            secret_code_copy[i] = -1
            guess_copy[i] = -1
    
    for i in range(len(secret_code_copy)):
        if guess_copy[i] != -1:
            try:
                misplaced_index = secret_code_copy.index(guess_copy[i])
                misplaced += 1
                secret_code_copy[misplaced_index] = -1
            except ValueError:
                pass
    
    return {"well_placed": well_placed, "misplaced": misplaced}

