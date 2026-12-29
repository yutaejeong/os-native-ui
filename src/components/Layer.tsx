import type { CSSProperties, ReactNode } from "react";
import { Portal } from "../NativeUI.js";
import { parts } from "../parts.js";
import { Modal, useModal, type ModalOwnProps } from "./modal.js";

export interface LayerProps extends ModalOwnProps {
  /** 스크린 리더가 읽을 이름 */
  label: string;
  /** 내용이 덮지 않은 자리를 눌러 닫을지. 기본값 false */
  dismissOnScrim?: boolean;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

const layer = parts("overlay");

/**
 * 모양 없이 화면을 덮는 모달. 사진 보기, 카메라, 지도처럼 앱이 화면을 통째로 그릴 때 쓴다.
 * 초점 가두기, Escape, 뒤로 가기는 Dialog와 같다. 닫는 단추는 앱이 그린다.
 */
export function Layer(props: LayerProps) {
  const { label, dismissOnScrim = false, children, className, style } = props;
  const modal = useModal(props);
  return modal.mounted ? (
    <Portal>
      <Modal frame={{ ...layer("root", { state: modal.state }, className), style }} modal={modal} label={label} dismissOnScrim={dismissOnScrim}>
        {children}
      </Modal>
    </Portal>
  ) : null;
}
