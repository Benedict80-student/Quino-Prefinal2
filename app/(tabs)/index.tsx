import { useMemo, useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';

/*
  Strategy:
  - Create a dynamic grid data model for a Minesweeper board.
  - Randomly place a fixed number of bombs on the board.
  - Compute the adjacent-bomb count for each cell.
  - Display the board on the home screen with a regenerate button,
    bomb count, and simple reveal interaction.
*/

type Cell = {
  row: number;
  col: number;
  isBomb: boolean;
  adjacentBombs: number;
  revealed: boolean;
};

const GRID_SIZE = 8;
const BOMB_COUNT = 10;

function createBoard(): Cell[][] {
  const total = GRID_SIZE * GRID_SIZE;
  const bombIndexes = new Set<number>();

  while (bombIndexes.size < BOMB_COUNT) {
    bombIndexes.add(Math.floor(Math.random() * total));
  }

  const board: Cell[][] = Array.from({ length: GRID_SIZE }, (_, row) =>
    Array.from({ length: GRID_SIZE }, (_, col) => {
      const index = row * GRID_SIZE + col;
      return {
        row,
        col,
        isBomb: bombIndexes.has(index),
        adjacentBombs: 0,
        revealed: false,
      };
    }),
  );

  for (let row = 0; row < GRID_SIZE; row += 1) {
    for (let col = 0; col < GRID_SIZE; col += 1) {
      if (board[row][col].isBomb) {
        board[row][col].adjacentBombs = -1;
        continue;
      }

      let count = 0;
      for (let dr = -1; dr <= 1; dr += 1) {
        for (let dc = -1; dc <= 1; dc += 1) {
          if (dr === 0 && dc === 0) continue;
          const nr = row + dr;
          const nc = col + dc;
          if (nr >= 0 && nr < GRID_SIZE && nc >= 0 && nc < GRID_SIZE) {
            if (board[nr][nc].isBomb) count += 1;
          }
        }
      }
      board[row][col].adjacentBombs = count;
    }
  }

  return board;
}

export default function HomeScreen() {
  const [board, setBoard] = useState<Cell[][]>(() => createBoard());
  const [revealedTotal, setRevealedTotal] = useState(0);

  const revealedText = useMemo(
    () => `${revealedTotal} / ${GRID_SIZE * GRID_SIZE} revealed`,
    [revealedTotal],
  );

  const handleRegenerate = () => {
    setBoard(createBoard());
    setRevealedTotal(0);
  };

  const toggleCell = (row: number, col: number) => {
    setBoard(prevBoard =>
      prevBoard.map((rowCells, rowIndex) =>
        rowCells.map((cell, colIndex) => {
          if (rowIndex !== row || colIndex !== col) return cell;
          if (cell.revealed) return cell;
          setRevealedTotal(total => total + 1);
          return { ...cell, revealed: true };
        }),
      ),
    );
  };

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <ThemedView style={styles.container}>
        <ThemedText type="title" style={styles.title}>
          Minesweeper Board
        </ThemedText>
        <ThemedText type="subtitle" style={styles.subtitle}>
          Grid display, bomb placement, number calculation, and regenerate control.
        </ThemedText>

        <ThemedView style={styles.statsBox}>
          <ThemedText type="defaultSemiBold">Bombs: {BOMB_COUNT}</ThemedText>
          <ThemedText type="defaultSemiBold">{revealedText}</ThemedText>
        </ThemedView>

        <Pressable style={styles.button} onPress={handleRegenerate}>
          <ThemedText type="defaultSemiBold" style={styles.buttonText}>
            Regenerate Board
          </ThemedText>
        </Pressable>

        <ThemedView style={styles.board}>
          {board.map((rowCells, rowIndex) => (
            <View key={`row-${rowIndex}`} style={styles.row}>
              {rowCells.map(cell => {
                const cellLabel = cell.revealed
                  ? cell.isBomb
                    ? '💣'
                    : cell.adjacentBombs > 0
                    ? String(cell.adjacentBombs)
                    : ''
                  : '';
                const cellStyle = [
                  styles.cell,
                  cell.revealed ? styles.cellRevealed : styles.cellHidden,
                  cell.isBomb && cell.revealed ? styles.bombCell : undefined,
                ];

                return (
                  <Pressable
                    key={`cell-${cell.row}-${cell.col}`}
                    style={cellStyle}
                    onPress={() => toggleCell(cell.row, cell.col)}>
                    <ThemedText
                      type="defaultSemiBold"
                      style={[styles.cellText, cell.isBomb ? styles.bombText : undefined]}>
                      {cellLabel}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </View>
          ))}
        </ThemedView>

        <ThemedText style={styles.instructions}>
          Tap any tile to reveal it. Numbers show how many bombs touch that cell.
        </ThemedText>
      </ThemedView>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flexGrow: 1,
  },
  container: {
    padding: 24,
    gap: 16,
  },
  title: {
    marginBottom: 4,
  },
  subtitle: {
    marginBottom: 16,
  },
  statsBox: {
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#dbe9f2',
    borderWidth: 1,
    borderColor: '#b7d3e2',
    gap: 8,
  },
  button: {
    alignSelf: 'flex-start',
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 14,
    backgroundColor: '#0a7ea4',
  },
  buttonText: {
    color: '#ffffff',
  },
  board: {
    marginTop: 16,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#0a7ea4',
    overflow: 'hidden',
  },
  row: {
    flexDirection: 'row',
  },
  cell: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#8ba9b7',
  },
  cellHidden: {
    backgroundColor: '#edf3f6',
  },
  cellRevealed: {
    backgroundColor: '#ffffff',
  },
  bombCell: {
    backgroundColor: '#f9d6d5',
  },
  cellText: {
    fontSize: 16,
  },
  bombText: {
    color: '#b00000',
  },
  instructions: {
    marginTop: 16,
    fontStyle: 'italic',
  },
});
