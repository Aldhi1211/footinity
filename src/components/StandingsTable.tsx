import React from 'react';
import { StyleSheet, ScrollView } from 'react-native';
import { DataTable, Text } from 'react-native-paper';
import { StandingRow } from '../types/match';

interface Props {
  standings: StandingRow[];
}

const StandingsTable: React.FC<Props> = ({ standings }) => {
  return (
    <ScrollView horizontal>
      <DataTable style={styles.table}>
        <DataTable.Header style={styles.header}>
          <DataTable.Title style={styles.teamCol}>
            <Text variant="labelMedium" style={styles.headerText}>Tim</Text>
          </DataTable.Title>
          <DataTable.Title numeric style={styles.col}>
            <Text variant="labelMedium" style={styles.headerText}>M</Text>
          </DataTable.Title>
          <DataTable.Title numeric style={styles.col}>
            <Text variant="labelMedium" style={styles.headerText}>W</Text>
          </DataTable.Title>
          <DataTable.Title numeric style={styles.col}>
            <Text variant="labelMedium" style={styles.headerText}>D</Text>
          </DataTable.Title>
          <DataTable.Title numeric style={styles.col}>
            <Text variant="labelMedium" style={styles.headerText}>L</Text>
          </DataTable.Title>
          <DataTable.Title numeric style={styles.col}>
            <Text variant="labelMedium" style={styles.headerText}>GF</Text>
          </DataTable.Title>
          <DataTable.Title numeric style={styles.col}>
            <Text variant="labelMedium" style={styles.headerText}>GA</Text>
          </DataTable.Title>
          <DataTable.Title numeric style={styles.col}>
            <Text variant="labelMedium" style={styles.headerText}>GD</Text>
          </DataTable.Title>
          <DataTable.Title numeric style={styles.col}>
            <Text variant="labelMedium" style={styles.headerText}>Pts</Text>
          </DataTable.Title>
        </DataTable.Header>

        {standings.map((row, index) => (
          <DataTable.Row key={row.teamId} style={index === 0 ? styles.topRow : undefined}>
            <DataTable.Cell style={styles.teamCol}>
              <Text variant="bodyMedium" style={styles.teamName}>
                {index === 0 ? '🏆 ' : `${index + 1}. `}Tim {row.teamId}
              </Text>
            </DataTable.Cell>
            <DataTable.Cell numeric style={styles.col}>
              <Text variant="bodySmall">{row.played}</Text>
            </DataTable.Cell>
            <DataTable.Cell numeric style={styles.col}>
              <Text variant="bodySmall">{row.won}</Text>
            </DataTable.Cell>
            <DataTable.Cell numeric style={styles.col}>
              <Text variant="bodySmall">{row.drawn}</Text>
            </DataTable.Cell>
            <DataTable.Cell numeric style={styles.col}>
              <Text variant="bodySmall">{row.lost}</Text>
            </DataTable.Cell>
            <DataTable.Cell numeric style={styles.col}>
              <Text variant="bodySmall">{row.goalsFor}</Text>
            </DataTable.Cell>
            <DataTable.Cell numeric style={styles.col}>
              <Text variant="bodySmall">{row.goalsAgainst}</Text>
            </DataTable.Cell>
            <DataTable.Cell numeric style={styles.col}>
              <Text variant="bodySmall">{row.goalDiff > 0 ? `+${row.goalDiff}` : row.goalDiff}</Text>
            </DataTable.Cell>
            <DataTable.Cell numeric style={styles.col}>
              <Text variant="bodyMedium" style={styles.points}>{row.points}</Text>
            </DataTable.Cell>
          </DataTable.Row>
        ))}
      </DataTable>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  table: {
    backgroundColor: '#fff',
    minWidth: 480,
  },
  header: {
    backgroundColor: '#f5f7f5',
  },
  headerText: {
    color: '#555',
    fontWeight: '700',
  },
  teamCol: {
    width: 100,
  },
  col: {
    width: 44,
    justifyContent: 'center',
  },
  teamName: {
    fontWeight: '600',
    color: '#1a1a1a',
  },
  points: {
    fontWeight: '800',
    color: '#22a855',
  },
  topRow: {
    backgroundColor: '#f0faf4',
  },
});

export default StandingsTable;
