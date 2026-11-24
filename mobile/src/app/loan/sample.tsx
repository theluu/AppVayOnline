import { useTranslation } from 'react-i18next';
import { Text } from '@/ui/typography';

import { colors } from '@/theme';
import { Screen } from '@/ui';

// Nội dung hợp đồng mẫu (fake) – SNF sẽ cung cấp bản chính thức.
const SAMPLE = `HỢP ĐỒNG TÍN DỤNG – SNF SMART CREDIT

Điều 1. Số tiền vay, thời hạn và mục đích vay theo thông tin đăng ký của Bên vay.

Điều 2. Lãi suất cố định theo gói vay, tính trên dư nợ gốc còn lại. Bên vay trả góp đều hàng tháng vào ngày thanh toán đã chọn.

Điều 3. Khoản thanh toán chậm chịu lãi phạt 150% lãi suất trong hạn tính trên số tiền chậm trả.

Điều 4. Bên vay được tất toán trước hạn; phí tất toán trước hạn theo biểu phí hiện hành của SNF.

Điều 5. Hợp đồng có hiệu lực kể từ khi Bên vay ký điện tử và SNF phê duyệt giải ngân.`;

export default function SampleContract() {
  const { t } = useTranslation();
  return (
    <Screen back title={t('loan.sample')}>
      <Text style={{ color: colors.text, lineHeight: 24 }}>{SAMPLE}</Text>
    </Screen>
  );
}
