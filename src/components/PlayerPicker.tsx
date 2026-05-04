import React, { useState } from 'react';
import { StyleSheet, View, TouchableOpacity, Modal, FlatList, Text } from 'react-native';
import { K } from '../theme/colors';

interface Props {
  label: string;
  players: string[];
  value: string;
  nameMap: Record<string, string>;
  onChange: (uid: string) => void;
}

const PlayerPicker: React.FC<Props> = ({ label, players, value, nameMap, onChange }) => {
  const [visible, setVisible] = useState(false);
  const selectedName = value ? (nameMap[value] ?? value) : 'Pilih Pemain';

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity style={styles.selector} onPress={() => setVisible(true)}>
        <Text style={[styles.selectorText, !value && styles.placeholder]}>{selectedName}</Text>
        <Text style={styles.arrow}>▼</Text>
      </TouchableOpacity>

      <Modal visible={visible} transparent animationType="slide">
        <View style={styles.overlay}>
          <View style={styles.modal}>
            <Text style={styles.modalTitle}>{label}</Text>
            <View style={styles.divider} />
            <FlatList
              data={players}
              keyExtractor={item => item}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={[styles.option, value === item && styles.selected]}
                  onPress={() => { onChange(item); setVisible(false); }}
                >
                  <Text style={value === item ? styles.selectedText : styles.optionText}>
                    {nameMap[item] ?? item}
                  </Text>
                </TouchableOpacity>
              )}
            />
            <TouchableOpacity style={styles.closeBtn} onPress={() => setVisible(false)}>
              <Text style={styles.closeBtnText}>Tutup</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { marginBottom: 12 },
  label: { fontSize: 12, color: K.textSecondary, marginBottom: 4, fontWeight: '600' },
  selector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: K.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: K.surface2,
  },
  selectorText: { fontSize: 14, color: K.textPrimary },
  placeholder: { color: K.textMuted },
  arrow: { fontSize: 12, color: K.textSecondary },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'flex-end' },
  modal: {
    backgroundColor: K.surface,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    maxHeight: '60%',
    paddingBottom: 16,
  },
  modalTitle: { padding: 16, fontWeight: '700', fontSize: 16, color: K.textPrimary },
  divider: { height: 1, backgroundColor: K.border, marginHorizontal: 16 },
  option: { paddingHorizontal: 16, paddingVertical: 12 },
  selected: { backgroundColor: K.surface2 },
  optionText: { fontSize: 14, color: K.textPrimary },
  selectedText: { fontSize: 14, color: K.green, fontWeight: '600' },
  closeBtn: {
    marginHorizontal: 16,
    marginTop: 8,
    backgroundColor: K.surface2,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
  },
  closeBtnText: { color: K.textSecondary, fontWeight: '600' },
});

export default PlayerPicker;
