import random


def _generate_random_path(size, obstacle_count):
    """Generates a random, guaranteed-solvable Hamiltonian path and obstacles."""
    target_length = size * size - obstacle_count

    for _ in range(200):
        start = (random.randrange(size), random.randrange(size))
        path = [start]
        visited = {start}

        while len(path) < target_length:
            r, c = path[-1]
            neighbors = [
                (r + dr, c + dc)
                for dr, dc in [(-1, 0), (1, 0), (0, -1), (0, 1)]
                if 0 <= r + dr < size and 0 <= c + dc < size and (r + dr, c + dc) not in visited
            ]
            if not neighbors:
                break
            next_cell = random.choice(neighbors)
            path.append(next_cell)
            visited.add(next_cell)

        if len(path) == target_length:
            obstacles = [
                (r, c)
                for r in range(size)
                for c in range(size)
                if (r, c) not in visited
            ]
            return start, obstacles

    # Fallback board if random search does not converge
    return (0, 0), [(1, 1)]


def create_board(difficulty="easy"):
    """Returns a random 3x3 (easy) or 4x4 (hard) game board and start position."""
    if difficulty == "hard":
        size = 4
        obstacle_count = 4
    else:
        size = 3
        obstacle_count = 1

    start, obstacles = _generate_random_path(size, obstacle_count)
    return {
        "size": size,
        "start": start,
        "obstacles": obstacles,
        "difficulty": difficulty,
    }


def validate_path(path, board=None):
    """Validates whether the player's path forms a valid Hamiltonian path."""
    if board is None:
        board = create_board()

    size = board["size"]
    start = tuple(board["start"])
    obstacles = {tuple(o) for o in board["obstacles"]}
    open_cells = {
        (r, c)
        for r in range(size)
        for c in range(size)
        if (r, c) not in obstacles
    }

    if not path or tuple(path[0]) != start:
        return False, f"Path must start at the START tile {start}."

    # Check that no tile is visited more than once
    if len(path) != len({tuple(p) for p in path}):
        return False, "You cannot visit the same tile twice."

    
    for prev_cell, curr_cell in zip(path, path[1:]):
        if tuple(curr_cell) in obstacles or tuple(curr_cell) not in open_cells:
            return False, "Path goes outside the grid or hits an obstacle."
        distance = abs(prev_cell[0] - curr_cell[0]) + abs(prev_cell[1] - curr_cell[1])
        if distance != 1:
            return False, "Move must be only one tile vertically or horizontally."

    # Check that all open tiles have been visited
    if {tuple(p) for p in path} != open_cells:
        return False, "Not all open tiles have been visited yet."

    return True, "Congratulations! You found the Hamiltonian path."




