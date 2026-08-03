import { render, screen, fireEvent } from '@testing-library/react-native';
import ItemCounter from '../ItemCounter';

describe('ItemCounter', () => {
  it('starts at count 0', () => {
    render(<ItemCounter />);
    expect(screen.getByText('Count: 0')).toBeTruthy();
  });

  it('increments when the button is pressed', () => {
    render(<ItemCounter />);
    fireEvent.press(screen.getByText('Increment'));
    expect(screen.getByText('Count: 1')).toBeTruthy();
  });
});