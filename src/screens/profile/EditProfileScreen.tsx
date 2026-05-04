import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Pressable,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RouteProp } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import auth from '@react-native-firebase/auth';
import {
  launchImageLibrary,
  launchCamera,
  ImageLibraryOptions,
  CameraOptions,
} from 'react-native-image-picker';
import { updateUserProfile } from '../../services/authService';
import { MainStackParamList } from '../../navigation/MainStack';
import { K } from '../../theme/colors';
import { CLOUDINARY_CLOUD_NAME, CLOUDINARY_UPLOAD_PRESET } from '../../config/cloudinary';

type Props = {
  navigation: NativeStackNavigationProp<MainStackParamList, 'EditProfile'>;
  route: RouteProp<MainStackParamList, 'EditProfile'>;
};

const PICKER_OPTIONS: ImageLibraryOptions & CameraOptions = {
  mediaType: 'photo',
  quality: 0.8,
  maxWidth: 512,
  maxHeight: 512,
};

const EditProfileScreen: React.FC<Props> = ({ navigation, route }) => {
  const { initialName, initialPhotoUrl } = route.params;
  const uid = auth().currentUser!.uid;

  const [name, setName] = useState(initialName);
  const [photoUrl, setPhotoUrl] = useState(initialPhotoUrl);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [saving, setSaving] = useState(false);
  const [pickerVisible, setPickerVisible] = useState(false);

  const uploadToCloudinary = (localUri: string): Promise<string> => {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append('file', {
        uri: localUri,
        type: 'image/jpeg',
        name: 'photo.jpg',
      } as any);
      formData.append('upload_preset', CLOUDINARY_UPLOAD_PRESET);
      formData.append('folder', 'profileImages');
      formData.append('public_id', `${uid}_${Date.now()}`);

      const xhr = new XMLHttpRequest();

      xhr.upload.onprogress = e => {
        if (e.lengthComputable) {
          setUploadProgress(Math.round((e.loaded / e.total) * 100));
        }
      };

      xhr.onreadystatechange = () => {
        if (xhr.readyState !== 4) return;
        try {
          const data = JSON.parse(xhr.responseText);
          if (xhr.status === 200) {
            resolve(data.secure_url);
          } else {
            const msg = data?.error?.message ?? xhr.responseText;
            reject(new Error(`${xhr.status}: ${msg}`));
          }
        } catch {
          reject(new Error(`Status ${xhr.status}`));
        }
      };

      xhr.onerror = () => reject(new Error('Koneksi gagal'));
      xhr.ontimeout = () => reject(new Error('Upload timeout'));
      xhr.timeout = 30000;

      xhr.open(
        'POST',
        `https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`,
      );
      xhr.send(formData);
    });
  };

  const pickFrom = async (source: 'gallery' | 'camera') => {
    setPickerVisible(false);

    const launch = source === 'gallery' ? launchImageLibrary : launchCamera;
    const result = await launch(PICKER_OPTIONS);

    if (result.didCancel || result.errorCode) return;

    const asset = result.assets?.[0];
    if (!asset?.uri) return;

    setUploading(true);
    setUploadProgress(0);
    try {
      const url = await uploadToCloudinary(asset.uri);
      setPhotoUrl(url);
    } catch (err: any) {
      Alert.alert('Upload Gagal', err?.message ?? 'Coba lagi.');
    } finally {
      setUploading(false);
    }
  };

  const handleRemovePhoto = () => {
    setPickerVisible(false);
    Alert.alert('Hapus Foto', 'Yakin ingin menghapus foto profil?', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Hapus', style: 'destructive', onPress: () => setPhotoUrl('') },
    ]);
  };

  const handleSave = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      Alert.alert('Peringatan', 'Nama tidak boleh kosong');
      return;
    }
    setSaving(true);
    try {
      await updateUserProfile(uid, { name: trimmed, photoUrl });
      navigation.goBack();
    } catch {
      Alert.alert('Gagal', 'Terjadi kesalahan saat menyimpan profil');
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} activeOpacity={0.7}>
          <Icon name="arrow-left" size={22} color={K.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Edit Profil</Text>
        <TouchableOpacity
          onPress={handleSave}
          disabled={saving || uploading}
          style={[styles.saveBtn, (saving || uploading) && styles.saveBtnDisabled]}
          activeOpacity={0.8}
        >
          {saving ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={styles.saveBtnText}>Simpan</Text>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Photo picker area */}
        <View style={styles.photoSection}>
          <TouchableOpacity
            style={styles.avatarTouch}
            onPress={() => setPickerVisible(true)}
            activeOpacity={0.8}
            disabled={uploading}
          >
            {photoUrl ? (
              <Image source={{ uri: photoUrl }} style={styles.photoPreview} />
            ) : (
              <View style={styles.photoPlaceholder}>
                <Icon name="account" size={52} color={K.textMuted} />
              </View>
            )}

            {/* Camera badge / upload overlay */}
            {uploading ? (
              <View style={styles.uploadOverlay}>
                <ActivityIndicator size="small" color="#fff" />
                <Text style={styles.uploadPct}>{uploadProgress}%</Text>
              </View>
            ) : (
              <View style={styles.cameraBadge}>
                <Icon name="camera" size={14} color="#fff" />
              </View>
            )}
          </TouchableOpacity>

          <Text style={styles.photoHint}>
            {uploading ? `Mengupload... ${uploadProgress}%` : 'Ketuk foto untuk mengubah'}
          </Text>
        </View>

        {/* Form */}
        <View style={styles.formCard}>
          <View style={styles.field}>
            <Text style={styles.fieldLabel}>Nama Lengkap</Text>
            <View style={styles.inputWrap}>
              <Icon name="account-outline" size={18} color={K.textMuted} style={styles.inputIcon} />
              <TextInput
                style={styles.input}
                value={name}
                onChangeText={setName}
                placeholder="Masukkan nama lengkap"
                placeholderTextColor={K.textMuted}
                autoCorrect={false}
              />
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Photo source picker modal */}
      <Modal
        visible={pickerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPickerVisible(false)}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setPickerVisible(false)}>
          <Pressable style={styles.sheet}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Ubah Foto Profil</Text>

            <TouchableOpacity style={styles.sheetItem} onPress={() => pickFrom('gallery')} activeOpacity={0.7}>
              <View style={[styles.sheetItemIcon, { backgroundColor: K.green + '22' }]}>
                <Icon name="image-multiple-outline" size={20} color={K.green} />
              </View>
              <Text style={styles.sheetItemText}>Pilih dari Galeri</Text>
              <Icon name="chevron-right" size={18} color={K.textMuted} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.sheetItem} onPress={() => pickFrom('camera')} activeOpacity={0.7}>
              <View style={[styles.sheetItemIcon, { backgroundColor: '#3B82F6' + '22' }]}>
                <Icon name="camera-outline" size={20} color="#3B82F6" />
              </View>
              <Text style={styles.sheetItemText}>Ambil Foto</Text>
              <Icon name="chevron-right" size={18} color={K.textMuted} />
            </TouchableOpacity>

            {photoUrl ? (
              <TouchableOpacity style={styles.sheetItem} onPress={handleRemovePhoto} activeOpacity={0.7}>
                <View style={[styles.sheetItemIcon, { backgroundColor: K.danger + '22' }]}>
                  <Icon name="trash-can-outline" size={20} color={K.danger} />
                </View>
                <Text style={[styles.sheetItemText, { color: K.danger }]}>Hapus Foto</Text>
                <Icon name="chevron-right" size={18} color={K.textMuted} />
              </TouchableOpacity>
            ) : null}

            <TouchableOpacity style={styles.cancelBtn} onPress={() => setPickerVisible(false)} activeOpacity={0.8}>
              <Text style={styles.cancelBtnText}>Batal</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: K.bg },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: K.border,
    backgroundColor: K.surface,
  },
  backBtn: { padding: 4, marginRight: 8 },
  headerTitle: { flex: 1, fontSize: 17, fontWeight: '700', color: K.textPrimary },
  saveBtn: {
    backgroundColor: K.green,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 7,
    minWidth: 70,
    alignItems: 'center',
  },
  saveBtnDisabled: { opacity: 0.5 },
  saveBtnText: { fontSize: 13, fontWeight: '700', color: '#fff' },

  scroll: { flex: 1 },
  scrollContent: { paddingBottom: 40 },

  photoSection: {
    alignItems: 'center',
    paddingVertical: 32,
    gap: 10,
  },
  avatarTouch: { position: 'relative' },
  photoPreview: {
    width: 110,
    height: 110,
    borderRadius: 55,
    borderWidth: 3,
    borderColor: K.green,
  },
  photoPlaceholder: {
    width: 110,
    height: 110,
    borderRadius: 55,
    backgroundColor: K.surface2,
    borderWidth: 3,
    borderColor: K.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  cameraBadge: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: K.green,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: K.bg,
  },
  uploadOverlay: {
    position: 'absolute',
    inset: 0,
    borderRadius: 55,
    backgroundColor: 'rgba(0,0,0,0.55)',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
  },
  uploadPct: { fontSize: 12, fontWeight: '700', color: '#fff' },
  photoHint: { fontSize: 12, color: K.textMuted },

  formCard: {
    marginHorizontal: 16,
    backgroundColor: K.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: K.border,
    padding: 16,
  },
  field: { gap: 8 },
  fieldLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: K.textSecondary,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  inputWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: K.surface2,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: K.border,
    paddingHorizontal: 12,
    gap: 10,
  },
  inputIcon: { flexShrink: 0 },
  input: { flex: 1, fontSize: 14, color: K.textPrimary, paddingVertical: 12 },

  // Bottom sheet modal
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: K.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 16,
    paddingBottom: 32,
    paddingTop: 12,
    gap: 4,
  },
  sheetHandle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: K.textMuted,
    alignSelf: 'center',
    marginBottom: 16,
  },
  sheetTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: K.textPrimary,
    marginBottom: 8,
    paddingHorizontal: 4,
  },
  sheetItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 4,
    borderRadius: 12,
  },
  sheetItemIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sheetItemText: {
    flex: 1,
    fontSize: 15,
    fontWeight: '500',
    color: K.textPrimary,
  },
  cancelBtn: {
    marginTop: 8,
    backgroundColor: K.surface2,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: K.border,
  },
  cancelBtnText: {
    fontSize: 15,
    fontWeight: '600',
    color: K.textSecondary,
  },
});

export default EditProfileScreen;
