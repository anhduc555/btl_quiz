import { useState } from 'react';
import Input from './ui/Input';

export default function PasswordInput(props) {
  const [visible, setVisible] = useState(false);

  return (
    <div className='grid gap-1.5'>
      <Input {...props} type={visible ? 'text' : 'password'} />
      <label className='flex w-fit cursor-pointer items-center gap-2 text-ui-caption text-ink-muted'>
        <input
          type='checkbox'
          checked={visible}
          onChange={() => setVisible((current) => !current)}
        />
        Hiện mật khẩu
      </label>
    </div>
  );
}